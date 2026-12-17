'use strict';
const assert = require('node:assert/strict');

// Check the rendered background (including the cat's pseudo-element), not
// just whether an image is available for this experiment.
module.exports = async function checkIllustration(scene, expected) {
  const actual = await scene.evaluate(root => {
    const photo = [root,...root.querySelectorAll('*')].some(node =>
      [null,'::before'].some(pseudo=>/data:image\/|assets\/img\/s55-22\.webp/.test(getComputedStyle(node,pseudo).backgroundImage)));
    const labels = [...root.querySelectorAll('.k41-credit')].map(el=>{
      const box=el.getBoundingClientRect(), bounds=root.getBoundingClientRect();
      return box.width>0 && box.height>0 && box.left>=bounds.left && box.top>=bounds.top &&
        box.right<=bounds.right && box.bottom<=bounds.bottom ? el.innerText : 'missing or clipped';
    });
    return {photo,labels,accessible:root.getAttribute('aria-label').includes('AI生成イメージ')};
  });
  assert.deepEqual(actual,{photo:expected,labels:expected?['AI生成イメージ']:[],accessible:expected});
};
