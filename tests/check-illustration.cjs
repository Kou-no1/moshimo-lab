'use strict';
const assert = require('node:assert/strict');

// Check the rendered background (including the cat's pseudo-element), not
// just whether an image is available for this experiment.
module.exports = async function checkIllustration(scene, expected) {
  const actual = await scene.evaluate(async root => {
    const id=root.dataset.diagram || root.closest('#knob-stage-040').dataset.topic;
    const expectedURL=new URL('assets/img/'+id+'.webp',document.baseURI).href;
    const urls=new Set();
    for(const node of [root,...root.querySelectorAll('*')]){
      for(const pseudo of [null,'::before']){
        const bg=getComputedStyle(node,pseudo).backgroundImage;
        for(const match of bg.matchAll(/url\("([^"]+)"\)/g)) urls.add(match[1]);
      }
    }
    for(const url of urls){
      if(url!==expectedURL) throw Error('Unexpected background for '+id+': '+url.slice(0,120));
      const image=new Image();
      image.src=url;
      await image.decode();
    }
    const photo=urls.size>0;
    const labels = [...root.querySelectorAll('.k41-credit')].map(el=>{
      const box=el.getBoundingClientRect(), bounds=root.getBoundingClientRect();
      return box.width>0 && box.height>0 && box.left>=bounds.left && box.top>=bounds.top &&
        box.right<=bounds.right && box.bottom<=bounds.bottom ? el.innerText : 'missing or clipped';
    });
    return {photo,labels,accessible:root.getAttribute('aria-label').includes('AI生成イメージ')};
  });
  assert.deepEqual(actual,{photo:expected,labels:expected?['AI生成イメージ']:[],accessible:expected});
};
