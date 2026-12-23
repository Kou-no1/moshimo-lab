import * as T from './vendor/three.module.min.js';

// Rasterize the very same SVG paths, including local window and tree references.
async function picture(content, box) {
  const [x,y,w,h] = box;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${4*w}" height="${4*h}" viewBox="${x} ${y} ${w} ${h}">${content}</svg>`;
  const url = URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally { URL.revokeObjectURL(url); }
}

export function loadArt(scene) {
  const defs = scene.querySelector('.k40-land defs').outerHTML;
  return Promise.all([
    picture(scene.querySelector('#knob-040-human').innerHTML,[0,0,100,240]),
    picture(defs+scene.querySelector('#k40-house').outerHTML,[294,144,168,142]),
    picture(defs+scene.querySelector('#k40-front-tree').outerHTML,[60,124,128,162])
  ]);
}

export function createView(host,item,fallback,art) {
  host.innerHTML = '<div class="s55-space s55-eye" role="img"><canvas></canvas><strong class="eye-height"></strong></div>';
  const space = host.firstElementChild;
  const canvas = space.firstElementChild;
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!context) throw Error('WebGL2 unavailable');
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(118,1,.1,200);
  camera.position.set(0,1.2,6);
  camera.rotation.x = T.MathUtils.degToRad(21);

  function plane(w,h,params) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial(params));
    scene.add(mesh);
    return mesh;
  }
  function board(image,x,height) {
    const map = new T.Texture(image);
    map.colorSpace = T.SRGBColorSpace;
    map.needsUpdate = true;
    const mesh = plane(image.width/image.height,1,{map,transparent:true});
    mesh.geometry.translate(0,.5,0);
    mesh.position.set(x,0,0);
    mesh.scale.setScalar(height);
    return mesh;
  }
  // The original ruler has 16 SVG units per metre. All feet share z=0. Keep the full 15 m silhouette clear of both boards.
  board(art[1],8.5,142/16);
  board(art[2],-7.5,162/16);
  const person = board(art[0],0,1);
  const ground = plane(220,220,{color:0xaade72});
  ground.rotation.x = -Math.PI/2;
  const grid = new T.GridHelper(80,40,0x91ca60,0x91ca60);
  grid.position.y = .005;
  scene.add(grid);
  function draw() {
    const {clientWidth:w,clientHeight:h} = space;
    if (!w || !h) return;
    renderer.setSize(w,h,false);
    camera.aspect = w/h;
    camera.setViewOffset(w,h,.044*w,-.03*h,w,h);
    renderer.render(scene,camera);
  }
  const resize = new ResizeObserver(draw);
  resize.observe(space);
  canvas.addEventListener('webglcontextlost',fallback);
  return {
    update(reading) {
      space.querySelector(".eye-height").textContent = reading.height+" m";
      person.scale.setScalar(reading.height);
      space.setAttribute('aria-label',item.label+' '+reading.height+' m');
      draw();
    },
    dispose() {
      resize.disconnect();
      canvas.removeEventListener('webglcontextlost',fallback);
      for(const obj of scene.children) {
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}
