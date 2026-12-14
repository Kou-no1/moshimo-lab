/* S55 v0.2.9 — experiment-first navigation, preserving original content. */
(function(g){
'use strict';
const steps=Object.freeze(['予想する','試す','理由を知る']);
function mount(root,item){
  if(!root||!item||root.querySelector('#labflow'))return false;
  const panels=[...root.children].filter(n=>n.matches('section.panel'));
  if(panels.length!==3)return false;
  const doc=root.ownerDocument,nav=root.querySelector('nav');
  const [predict,tryPanel,reason]=panels;
  const targets=panels.map(panel=>panel.querySelector('h2,h3')||panel);
  panels.forEach((p,i)=>{p.classList.add('labflow-panel','labflow-'+(i+1));targets[i].tabIndex=-1;});
  function go(i){
    targets[i].scrollIntoView({block:'start',behavior:'auto'});
    targets[i].focus({preventScroll:true});
  }
  const flow=doc.createElement('div');flow.id='labflow';flow.dataset.topic=item.id;flow.className='labflow-nav';flow.setAttribute('role','group');flow.setAttribute('aria-label','実験の進め方');
  steps.forEach((label,i)=>{
    const b=doc.createElement('button');b.type='button';b.className='labflow-step';b.dataset.stage=String(i+1);
    b.innerHTML='<span class="labflow-number" aria-hidden="true">'+(i+1)+'</span><span>'+label+'</span>';
    b.addEventListener('click',()=>go(i));flow.append(b);
  });
  if(nav)nav.after(flow);else predict.before(flow);
  const title=predict.querySelector('h2'),figure=predict.querySelector('.labphoto'),source=figure?.querySelector('img');
  if(title&&figure&&source){
    const header=doc.createElement('div');header.className='labflow-heading';
    title.before(header);header.append(title);
    const preview=doc.createElement('img');preview.className='labflow-preview';preview.src=source.src;preview.alt='';preview.width=160;preview.height=90;preview.decoding='async';header.append(preview);
    const label=doc.createElement('p');label.className='labflow-photo-note';label.textContent='AI生成イメージ';header.after(label);
    figure.classList.add('labflow-fullphoto');
    const sourceHeading=[...reason.querySelectorAll('h3')].find(h=>h.textContent==='参考資料');
    if(sourceHeading)sourceHeading.before(figure);else tryPanel.append(figure);
  }
  const question=predict.querySelector('h3');if(question)question.classList.add('labflow-prompt');
  const action=doc.createElement('button');action.type='button';action.className='button primary labflow-next';action.textContent='条件を変えて試す →';
  action.addEventListener('click',()=>go(1));predict.append(action);
  const next=doc.createElement('button');next.type='button';next.className='button labflow-next';next.textContent='理由を確かめる →';
  next.addEventListener('click',()=>go(2));tryPanel.append(next);
  const answers=predict.querySelector('#choices');if(answers){answers.setAttribute('role','group');if(question){question.id='labflow-prediction';answers.setAttribute('aria-labelledby',question.id);}}
  const numbers=tryPanel.querySelector('#values');if(numbers){numbers.setAttribute('role','group');targets[1].id='labflow-condition';numbers.setAttribute('aria-labelledby',targets[1].id);}
  return true;
}
g.S55_EXPERIENCE_029=Object.freeze({mount,steps});
})(globalThis);
