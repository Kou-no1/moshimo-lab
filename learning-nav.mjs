// Pure navigation: never changes learning records or estimates mastery.
export function learningCourses(grade,purpose,freeCourses,schoolCourses){
  const free=freeCourses[grade]||freeCourses.free||[];
  const school=schoolCourses[grade]||[];
  return purpose==='school'&&school.length?school:free;
}
export function learningRecommendation(ids,purpose,state,lookup){
  const valid=[...new Set(ids)].filter(id=>lookup(id)?.question);
  const done=new Set(state.completed||[]), recent=(state.recent||[]).filter(id=>valid.includes(id));
  const unfinished=valid.filter(id=>!done.has(id));
  const result=(id,reason)=>({id:id||null,reason,recorded:valid.filter(x=>done.has(x)).length,total:valid.length});
  if(!valid.length)return result(null,'no-content');
  if(purpose==='review'){
    const previous=recent.find(id=>done.has(id))||valid.find(id=>done.has(id))||recent[0];
    return previous?result(previous,done.has(previous)?'review-recorded':'review-visited'):result(valid[0],'review-no-history');
  }
  if(purpose==='challenge')return result(unfinished.at(-1)||valid.at(-1),'challenge');
  return result(unfinished[0]||valid[0],unfinished.length?'next-unrecorded':'all-recorded');
}
