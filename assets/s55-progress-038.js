/* S55 v0.3.8 — learner-directed discoveries, only for the current page session. */
(function(g){
'use strict';

function conditionKeys(item){
  if(item.kind!=='visual')return (item.values||[]).map(String);
  return (item.axes||[]).reduce((all,axis)=>all.flatMap(prefix=>axis.options.map((_,i)=>[...prefix,i])),[[]]).map(indices=>indices.join(':'));
}

function createStore(items){
  const catalog=new Map(items.map(item=>[item.id,{keys:new Set(conditionKeys(item)),answers:item.choices.length}]));
  const states=new Map();
  const empty=()=>({prediction:null,conditions:new Set(),earned:false});
  const ensure=id=>{if(!states.has(id))states.set(id,empty());return states.get(id);};
  function get(id){
    const spec=catalog.get(id);if(!spec)return null;
    const state=states.get(id)||empty(),count=state.conditions.size,total=spec.keys.size;
    const predicted=state.prediction!==null;
    return {predicted,prediction:state.prediction,conditions:[...state.conditions],count,total,ready:predicted&&count>=2,earned:state.earned};
  }
  function predict(id,index){
    const spec=catalog.get(id);if(!spec||!Number.isInteger(index)||index<0||index>=spec.answers)return false;
    const state=ensure(id);if(state.prediction!==null)return false;
    state.prediction=index;return true;
  }
  function observe(id,key){
    if(typeof key!=='string'||!catalog.get(id)?.keys.has(key))return false;
    const state=ensure(id);if(state.conditions.has(key))return false;
    state.conditions.add(key);return true;
  }
  function complete(id){
    const state=get(id);if(!state||!state.ready||state.earned)return false;
    ensure(id).earned=true;return true;
  }
  function summary(ids=[...catalog.keys()]){
    const valid=[...new Set(ids)].filter(id=>catalog.has(id));
    let earned=0,started=0;
    for(const id of valid){const s=get(id);if(s.earned)earned++;else if(s.predicted||s.count)started++;}
    return {total:valid.length,earned,started};
  }
  return Object.freeze({get,predict,observe,complete,summary});
}

let store=null,active=null;
function configure(items){if(!store)store=createStore(items);}
function update(id){if(active?.id===id&&active.node.isConnected)active.render();}
function predict(id,index){if(store?.predict(id,index))update(id);}
function observe(id,key){if(store?.observe(id,key))update(id);}

function cardMarkup(item){
  const state=store?.get(item.id);if(!state)return '';
  const started=state.predicted||state.count>0;
  const status=state.earned?'発見済み':started?'体験中':'未体験';
  const variant=state.earned?'earned':started?'started':'new';
  return '<span class="progress038-card-mark" data-state="'+variant+'">'+(state.earned?'★ ':started?'◐ ':'○ ')+status+'</span>';
}

function element(doc,tag,cls,value){
  const node=doc.createElement(tag);if(cls)node.className=cls;
  if(value!==undefined)node.textContent=value;return node;
}
function mountTopic(root,item,{flow=root.querySelector('#labflow'),reason=root.querySelector('.labflow-3')}={}){
  if(!store?.get(item.id)||root.querySelector('#progress-038-topic'))return false;
  if(!flow||!reason)return false;
  const doc=root.ownerDocument,node=element(doc,'section','progress038-topic');
  node.id='progress-038-topic';node.setAttribute('aria-labelledby','progress-038-title');
  const title=element(doc,'h3','','発見スタンプ');title.id='progress-038-title';
  const status=element(doc,'p','progress038-status');status.id='progress-038-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
  const steps=element(doc,'div','progress038-steps');
  const stages=['予想する','ためす','理由を読む'].map((label,index)=>{
    const s=element(doc,'div','progress038-step');s.dataset.step=String(index+1);
    const icon=element(doc,'span','progress038-symbol');icon.setAttribute('aria-hidden','true');
    const text=element(doc,'strong','',label);
    s.setAttribute('role','group');
    s.append(icon,text);steps.append(s);return {s,icon,label};
  });
  node.append(title,status,steps);
  flow.after(node);
  const finish=element(doc,'div','progress038-finish');finish.id='progress-038-finish';
  const hint=element(doc,'p','progress038-hint');hint.id='progress-038-hint';hint.setAttribute('role','status');
  const button=element(doc,'button','progress038-earn');button.type='button';button.id='progress-038-earn';
  button.setAttribute('aria-describedby',hint.id);
  finish.append(hint,button);
  const next=reason.querySelector('a[href="#home"]');if(next)next.before(finish);else reason.append(finish);
  function render(){
    const state=store.get(item.id);
    const compact=item.kid?.compactHints;
    const completed=[state.predicted,state.count>=2,state.earned];
    stages.forEach(({s,icon,label},i)=>{
      s.setAttribute('aria-label',label+(completed[i]?'、できた':'、まだ'));
      s.dataset.done=String(completed[i]);icon.textContent=completed[i]?'✓':String(i+1);
    });
    node.dataset.earned=String(state.earned);
    status.textContent=completed.filter(Boolean).length+' / 3 ステップ';
    if(state.earned)hint.textContent=compact?'スタンプゲット！':'スタンプゲット！ まだためせるよ。';
    else if(state.ready)hint.textContent=compact?'':'読んだら押そう。';
    else if(!state.predicted)hint.textContent='まず予想しよう。まちがえてもOK。';
    else if(state.count===1)hint.textContent=item.kid?.compare?.(state).hint ?? 'もう1つ ためそう';
    else hint.textContent='あと2つためそう。';
    hint.hidden=!hint.textContent;
    button.disabled=!state.ready||state.earned;
    button.textContent=state.earned?'★ 獲得済み':'読んだ！ スタンプをもらう';
  }
  button.addEventListener('click',()=>{if(store.complete(item.id))render();});
  active={id:item.id,node,render};render();return true;
}

function mountHome(root,items,categories=[]){
  active=null;
  const filters=root.querySelector('#filters');if(!store||!filters||root.querySelector('#progress-038-home'))return false;
  const doc=root.ownerDocument,overall=store.summary(items.map(item=>item.id));
  const section=element(doc,'section','progress038-home');section.id='progress-038-home';section.setAttribute('aria-labelledby','progress-038-home-title');
  const label=element(doc,'p','progress038-eyebrow','MY DISCOVERIES');
  const title=element(doc,'h3','','発見スタンプ');title.id='progress-038-home-title';
  const count=element(doc,'p','progress038-overall','★ '+overall.earned+' / '+overall.total+' テーマ');count.id='progress-038-total';
  const bar=element(doc,'progress','progress038-bar');bar.max=overall.total||1;bar.value=overall.earned;bar.setAttribute('aria-label','発見スタンプの獲得数');
  const ongoing=element(doc,'p','progress038-hint','体験中 '+overall.started+' テーマ');ongoing.id='progress-038-ongoing';
  const groups=element(doc,'div','progress038-groups');
  for(const category of categories.filter(c=>c.key!=='all')){
    const s=store.summary(category.ids);if(!s.total)continue;
    const group=element(doc,'div','progress038-group');group.dataset.category=category.key;
    const name=element(doc,'span','',category.label),result=element(doc,'strong','',s.earned+' / '+s.total);
    group.append(name,result);groups.append(group);
  }
  section.append(label,title,count,bar,ongoing,groups);filters.before(section);return true;
}
g.S55_PROGRESS_038=Object.freeze({createStore,conditionKeys,configure,get:id=>store?.get(id),predict,observe,cardMarkup,mountTopic,mountHome});
})(globalThis);
