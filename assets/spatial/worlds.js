import * as T from './vendor/three.module.min.js';
import land from './land.js';

const {PI,sin,cos} = Math;
const V = (x,y,z)=>new T.Vector3(x,y,z);
function shape(parent, geometry, color, x=0,y=0,z=0, options={}) {
  const object = new T.Mesh(geometry,new T.MeshStandardMaterial({color,...options}));
  object.position.set(x,y,z);
  parent.add(object);
  return object;
}
function ball(parent,r,color,...pos) {
  return shape(parent,new T.SphereGeometry(r,32,20),color,...pos);
}
function rod(parent,start,end,r,color) {
  const dir = end.clone().sub(start);
  const obj = shape(parent,new T.CylinderGeometry(r,r,dir.length(),16),color);
  obj.position.lerpVectors(start,end,.5);
  obj.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());
  return obj;
}
function camera(aspect,height,width) {
  const top = Math.max(height,width/aspect)/2;
  const c = new T.OrthographicCamera(-top*aspect,top*aspect,top,-top,.1,30);
  c.position.z = 8;
  return c;
}
function earthMap() {
  const paper = document.createElement('canvas');
  paper.width = 1080;
  paper.height = 540;
  const ctx = paper.getContext('2d');
  const gradient = ctx.createLinearGradient(0,0,0,540);
  ['#d6ffff','#2167be','#109bd0','#1952a6','#e3ffff'].forEach((c,i)=>gradient.addColorStop(i/4,c));
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,1080,540);
  const terrain = ctx.createLinearGradient(0,0,0,540);
  ['#f5ffff','#6caf82','#a6cd67','#399a70','#f9ffff'].forEach((c,i)=>terrain.addColorStop(i/4,c));
  ctx.fillStyle = terrain;
  ctx.beginPath();
  for (const ring of land) {
    ctx.moveTo(ring[0],ring[1]);
    for (let i=2;i<ring.length;i+=2) ctx.lineTo(ring[i],ring[i+1]);
    ctx.closePath();
  }
  ctx.fill('evenodd');
  ctx.strokeStyle = '#e6ffff40';
  for (let x=0;x<1080;x+=45) ctx.strokeRect(x,0,45,540);
  for (let y=0;y<540;y+=45) ctx.strokeRect(0,y,1080,45);
  const map = new T.CanvasTexture(paper);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function globe(parent,resources,r,cut) {
  const map = resources.map ||= earthMap();
  const surface = new T.SphereGeometry(r,64,40,cut?PI:0,cut?PI:2*PI);
  // Remap the hemisphere to the corresponding half of the globe.
  const uv = surface.attributes.uv;
  if (cut) for(let i=0;i<uv.count;i++) uv.setX(i,.5+.5*uv.getX(i));
  const shell = shape(parent,surface,0xffffff,0,0,0,{map});
  if (!cut) shell.rotation.y = -1.92;
  else {
    shape(parent,new T.CircleGeometry(r*.965,96),0xed9040);
    shape(parent,new T.RingGeometry(r*.965,r,96),0x9beddf);
    for(const f of [.25,.5,.75])
      shape(parent,new T.RingGeometry(r*f,r*(f+.008),96),0xffd186,0,0,.004);
  }
}

function planets({group,resources,reading,alternate,label}) {
  const planets = [1,reading.value].map((ratio,i)=>{
    const earth = new T.Group();
    const r = ratio*.315;
    group.add(earth);
    earth.position.set(i ? .46 : -.87,-.02,0);
    globe(earth,resources,r,alternate);
    if (alternate) {
      rod(earth,V(0,0,.01),V(r,0,.01),.022,0x231d48);
      for(let n=.5;n<ratio;n+=.5) {
        rod(earth,V(n*.315,-.04,.029),V(n*.315,.04,.029),.009,0xffffff);
      }
      ball(earth,.04,0xffffff,0,0,.02);
    }
    label(group,i?reading.tick:'1倍',earth.position.x,-1.15,0);
    return earth;
  });
  return {limit:alternate?[-1,1]:null,orient(yaw,a){
    planets.forEach(p=>p.rotation.y=yaw);
    return camera(a,2.82,3.16);
  }};
}

function tunnel({group,resources,item,reading,alternate,label}) {
  const {position} = globalThis.S55_MODEL_030.tunnelData(reading.value);
  globe(group,resources,1,true);
  rod(group,V(-1,0,.01),V(1,0,.01),.068,0x132540);
  for (const x of [-1,0,1]) {
    rod(group,V(x,-.13,.02),V(x,.13,.02),.014,0xeaffff);
    label(group,['出発','中心','反対側'][x+1],x,-.34,.05);
  }
  // Equal intervals of time, not equal distances along the tunnel.
  for(const value of item.values) {
    const stop = globalThis.S55_MODEL_030.tunnelData(value).position;
    if (stop!==position) ball(group,.032,0xffffcf,2*stop-1,0,.08);
  }
  const x = 2*position-1;
  ball(group,.112,0xff3452,x,0,.09,{emissive:0x9e0824});
  shape(group,new T.TorusGeometry(.116,.015,10,48),0xffffff,x,0,.1);
  group.position.y = -.12;
  return {fixed:alternate,limit:[-.81,.81],orient(yaw,a){
    group.rotation.y = yaw;
    return camera(a,2.7,3.12);
  }};
}

function laps({group,resources,reading,label,alternate}) {
  const {segments} = globalThis.S55_MODEL_033.lengthData(reading.value);
  const colors = [0xffda43,0xff5668,0xe7fffa];
  const axis = new T.Group();
  group.add(axis);
  if(!alternate) globe(axis,resources,1,false);
  // Align all starts with the front meridian. In the overhead view, lay
  // the three turns side by side at the same scale to reveal partial laps.
  segments.forEach((portion,i)=>{
    const band = new T.Group();
    axis.add(band);
    if (alternate) {
      band.position.x = (i-1)*2.45;
      globe(band,resources,.92,false);
      label(group,(i+1)+'周目',band.position.x,-1.49,0);
      shape(band,new T.TorusGeometry(1.035,.045,10,96),0x467092);
    } else {
      band.position.y = .14-i*.14;
      band.rotation.x = PI/2;
    }
    if (!portion) return;
    const ring = shape(band,new T.TorusGeometry(1.035,.055,12,96,portion*2*PI),colors[i],0,0,.01,
      {emissive:colors[i],emissiveIntensity:.28});
    ring.rotation.z = alternate ? PI/2 : 0;
    const end = portion*2*PI+ring.rotation.z;
    ball(band,.092,0xffffff,1.035*cos(end),1.035*sin(end),.02);
  });
  if (!alternate) {
    rod(axis,V(1.035,-.24,0),V(1.035,.28,0),.024,0xffffff);
    ball(axis,.07,0xff4259,1.035,.28,0);
    group.rotation.x = .3;
    label(axis,'出発',1.035,.65,0,true);
  }
  group.position.y = -.12;
  return {fixed:alternate,orient(yaw,a){
    axis.rotation.y = alternate ? 0 : yaw-PI/2;
    return alternate ? camera(a,4.7,7.5) : camera(a,2.65,3);
  }};
}

function water({group,item,reading,alternate,label}) {
  const {percent,buoyancy,support,max} = globalThis.S55_MODEL_027.buoyancyData(item,reading.value);
  const wet = percent/100;
  // A constant cross section makes the submerged volume proportional to depth.
  if (wet>0) shape(group,new T.BoxGeometry(1,wet,1),0x30dbc9,0,-wet/2,0);
  if (wet<1) shape(group,new T.BoxGeometry(1,1-wet,1),0xffaa30,0,(1-wet)/2,0);
  const edge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),
    new T.LineBasicMaterial({color:0xfffee8}));
  edge.position.y = .5-wet;
  group.add(edge);
  for (const x of [-1.45,1.45]) for(const z of [-.92,.92]) {
    if(x>0) rod(group,V(x,0,z),V(-x,0,z),.012,0x95ecff);
    if(z>0) rod(group,V(x,0,z),V(x,0,-z),.012,0x95ecff);
    rod(group,V(x,0,z),V(x,-1.18,z),.009,0x95ecff);
  }
  shape(group,new T.BoxGeometry(2.9,.045,1.84),0x1c6aa5,0,-1.2,0);
  shape(group,new T.BoxGeometry(2.9,1.18,1.84),0x2dbeff,0,-.59,0,
    {transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide});
  const tank = new T.Group();
  tank.add(...group.children.slice());
  group.add(tank);
  // Force arrows sit beside the tank, with a common length scale.
  for (const [x,value,color,name] of [[-1.67,buoyancy,0x3fffe5,'水'],[1.67,support,0xffc048,'手']]) {
    const h = value/max*1.28;
    if (h) {
      rod(group,V(x,-.8,2),V(x,h-.98,2),.038,color);
      shape(group,new T.ConeGeometry(.122,.21),color,x,h-.89,2);
    }
    label(group,name,x,-1.04,2);
  }
  group.position.y = .07;
  return {fixed:alternate,limit:[-.6,.6],orient(yaw,a){
    // Keep the indicators facing the viewer while the tank turns.
    tank.rotation.set(alternate?0:.31,yaw,0);
    return camera(a,3.38,4.28);
  }};
}

// Directions on the observer's sky, around the antisolar axis. Only the part
// above the horizon exists in this flat-ground model. The red rim sets the apex.
function rainbow({group,item,reading,alternate,label}) {
  const {sun,apex,visible} = globalThis.S55_MODEL_028.rainbowData(item,reading.value);
  const rad = PI/180, h = sun*rad;
  const eye = V(0,0,0);
  const sky = (r,t)=>V(sin(r)*sin(t),sin(r)*cos(t)*cos(h)-cos(r)*sin(h),
    -cos(r)*cos(h)-sin(r)*cos(t)*sin(h)).multiplyScalar(2.25);
  const floor = shape(group,new T.CircleGeometry(3.15,96),0x419d79,0,-.22,0);
  floor.rotation.x = -PI/2;
  if (visible) {
    const colors = [0xff4645,0xff973e,0xffe557,0x7ef078,0x58d5ff,0x9794ff,0xdc80ff];
    colors.forEach((color,i)=>{
      const outer = h+apex*rad-i*.006;
      if (outer<=h) return;
      const inner = Math.max(h,outer-.006);
      const vertices = [], indices = [];
      for (let j=0;j<=96;j++) {
        for(const r of [outer,inner]) {
          const end = Math.acos(Math.min(1,Math.tan(h)/Math.tan(r)));
          vertices.push(...sky(r,(j/48-1)*end).toArray());
        }
        const k = 2*j;
        if(j) indices.push(k-2,k-1,k,k,k-1,k+1);
      }
      const ribbon = new T.BufferGeometry();
      ribbon.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      ribbon.setIndex(indices);
      group.add(new T.Mesh(ribbon,new T.MeshBasicMaterial({color,side:T.DoubleSide})));
    });
  }
  if (alternate) {
    floor.position.y = -.04;
    floor.scale.setScalar(15);
    if (!visible) label(group,'虹は見えない',0,.48,-2);
    return {fixed:true,orient(_,a){
      const c = new T.PerspectiveCamera(Math.max(64,2*Math.atan(1.17/a)/rad),a,.01,50);
      c.rotation.x = 14*rad;
      return c;
    }};
  }
  const solar = V(0,2.25*sin(h),2.25*cos(h));
  ball(group,.2,0xffd047,...solar.toArray(),{emissive:0xffb313,emissiveIntensity:.65});
  label(group,'太陽',solar.x,solar.y+.4,solar.z);
  rod(group,eye,solar,.015,0xffd769);
  if(visible) rod(group,eye,sky(h+apex*rad,0),.014,0xffffff);
  ball(group,.105,0xffdcaf,0,0,0);
  ball(group,.088,0x163856,0,.05,.026);
  shape(group,new T.CylinderGeometry(.082,.13,.17),0xff6331,0,-.145,0);
  label(group,'自分',0,-.53,0);
  group.position.y = -.42;
  return {limit:[.65,2.49],orient(yaw,a){
    group.rotation.set(.17,yaw,0);
    return camera(a,4.6,6.62);
  }};
}

const scenes = {'s55-03':planets,'s55-13':tunnel,'s55-19':water,'s55-24':rainbow,'s55-28':laps};
export function build(state) {
  state.group.position.set(0,0,0);
  state.group.rotation.set(0,0,0);
  return scenes[state.item.id](state);
}
