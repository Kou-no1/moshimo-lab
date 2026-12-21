import * as T from './vendor/three.module.min.js';
import {build} from './worlds.js';

const views = {
  's55-03': ['中を見る','外を見る',-.35],
  's55-13': ['正面から','ななめから',-.58],
  's55-19': ['真横から','ななめから',-.53],
  's55-24': ['目の位置','横から',.87],
  's55-28': ['周ごとに','地球へ',.48]
};

function release(group) {
  group.traverse(node => {
    node.geometry?.dispose();
    node.material?.dispose();
  });
}

export function createView(host, item, fallback) {
  const [action, undo, initial] = views[item.id];
  host.innerHTML = `<div class="s55-space" role="img"><canvas></canvas></div>
    <div class="s55-angles" role="group" aria-label="見る向き">
      <button type="button" aria-label="左に回す">↶</button>
      <button type="button" aria-label="右に回す">↷</button>
      <button type="button"></button><button type="button">元へ</button>
    </div>`;
  const space = host.firstElementChild;
  const canvas = space.firstElementChild;
  const [left,right,change,reset] = host.querySelectorAll('button');
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!context) throw Error('WebGL2 unavailable');
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  const scene = new T.Scene();
  const sun = new T.DirectionalLight(0xfff4da, 2.2);
  sun.position.set(-4,6,5);
  scene.add(sun,new T.HemisphereLight(0xe2f7ff,0x819abe,1.9));
  const group = new T.Group();
  scene.add(group);
  const labels = [];
  const resources = {};
  let reading, world, frame, drag, disposed = false;
  let yaw = initial, alternate = false;
  function draw() {
    frame = 0;
    const w = space.clientWidth, h = space.clientHeight;
    if (!w || !h || disposed || !world) return;
    renderer.setSize(w,h,false);
    const camera = world.orient(yaw, w/h);
    renderer.render(scene,camera);
    for (const {node,anchor,frontOnly} of labels) {
      const p = anchor.getWorldPosition(new T.Vector3());
      node.hidden = frontOnly && p.z<0;
      p.project(camera);
      const margin = node.offsetWidth/2 + 4;
      node.style.left = T.MathUtils.clamp((1+p.x)*w/2,margin,w-margin)+'px';
      node.style.top = T.MathUtils.clamp((1-p.y)*h/2,15,h-15)+'px';
    }
  }
  function schedule() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }
  function label(parent, text, x,y,z,frontOnly=false) {
    const anchor = new T.Object3D();
    anchor.position.set(x,y,z);
    parent.add(anchor);
    const node = document.createElement('b');
    node.textContent = text;
    space.append(node);
    labels.push({node,anchor,frontOnly});
  }
  function update(next) {
    reading = next;
    release(group);
    group.clear();
    labels.splice(0).forEach(({node})=>node.remove());
    world = build({group,item,reading,alternate,label,resources});
    space.setAttribute('aria-label',[item.title,reading.tick,...labels.map(l=>l.node.textContent),
      ...reading.meters.map(m=>m.label+m.text)].join('、'));
    change.textContent = alternate ? undo : action;
    left.disabled = right.disabled = !!world.fixed;
    draw();
  }
  function turn(angle) {
    if (world.fixed) return;
    yaw = world.limit ? T.MathUtils.clamp(angle,...world.limit) : angle;
    schedule();
  }
  left.onclick = ()=>turn(yaw-.6);
  right.onclick = ()=>turn(yaw+.6);
  function setView(value) {
    alternate = value;
    yaw = value ? 0 : initial;
    try { update(reading); } catch { fallback(); }
  }
  change.onclick = ()=>setView(!alternate);
  reset.onclick = ()=>setView(false);
  canvas.onpointerdown = e=>{
    if (!e.isPrimary || world.fixed) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {x:e.clientX, yaw, id:e.pointerId};
  };
  canvas.onpointermove = e=>{
    if (drag?.id === e.pointerId) turn(drag.yaw + (e.clientX-drag.x)*5/space.clientWidth);
  };
  canvas.onlostpointercapture = ()=>{ drag = null; };
  canvas.addEventListener('webglcontextlost',fallback);
  const resize = new ResizeObserver(schedule);
  resize.observe(space);
  return {update,dispose(){
    disposed = true;
    resize.disconnect();
    cancelAnimationFrame(frame);
    canvas.removeEventListener('webglcontextlost',fallback);
    release(group);
    resources.map?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }};
}
