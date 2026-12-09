// Release metadata gate only. A successful result is not a scientific review.
// All checks fail closed; preview and deployment must remain separate.
const release_nonempty=v=>typeof v==='string'&&v.trim().length>0;
const release_validId=v=>typeof v==='string'&&/^s55-(?:0[1-9]|[1-9]\d|100)$/.test(v);
const release_dateValue=v=>{
 if(typeof v!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(v))return NaN;
 const t=Date.parse(v);return Number.isFinite(t)&&new Date(t).toISOString()===v.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z')?t:NaN;
};
const release_onOrBefore=(v,now)=>Number.isFinite(release_dateValue(v))&&release_dateValue(v)<=now;
const release_validSource=s=>{
 try{const u=new URL(s?.url);return release_nonempty(s.title)&&release_nonempty(s.note)&&/^\d{4}-\d{2}-\d{2}$/.test(s.checkedAt)&&Number.isFinite(release_dateValue(s.checkedAt+'T00:00:00Z'))&&u.protocol==='https:'&&!u.username&&!u.password&&!!u.hostname;}catch{return false;}
};
export const blockerLabels=Object.freeze({article:'記事の内容・解答・条件が不足',review:'記事の科学・学年表現の最終監修が未承認',version:'記事の版に対応した監修記録が未登録',source:'出典の項目・HTTPSリンク・確認日が不足',image:'記事に対応したWeb画像が未登録',imageReview:'画像の科学的確認が未承認',rights:'画像のWeb公開利用権が未確認',imageEvidence:'画像の生成ID・Webパスに対応する承認記録が未登録',qa:'実端末・配信URLでのQAが未承認',authorization:'公開の明示承認が未登録',date:'公開日時が未設定・不正・未来',assetFile:'Web画像ファイルが不足または不正',duplicate:'記事IDが重複'});
export function publicationBlockers(article,media,options={}){
 const now=options.now??Date.now();const a=article||{};const errors=[];
 if(!release_validId(a.id)||!release_nonempty(a.title)||!release_nonempty(a.question)||!Array.isArray(a.choices)||a.choices.length!==3||!a.choices.every(release_nonempty)||!Number.isInteger(a.answer)||a.answer<0||a.answer>2||!['easy','standard','advanced'].every(k=>release_nonempty(a.levels?.[k]))||!['facts','assumptions','uncertainties'].every(k=>Array.isArray(a[k])&&a[k].length>0&&a[k].every(release_nonempty)))errors.push('article');
 if(a.reviewStatus!=='approved')errors.push('review');
 const proof=a.releaseApproval||{};
 const versionOk=release_nonempty(a.version)&&proof.articleVersion===a.version;
 if(!versionOk||!release_nonempty(proof.scienceRecord)||!release_onOrBefore(proof.scienceAt,now))errors.push('version');
 if(!Array.isArray(a.sources)||!a.sources.length||!a.sources.every(s=>release_validSource(s)&&release_onOrBefore(s.checkedAt+'T00:00:00Z',now)))errors.push('source');
 const m=media?.[a.id];
 const safeAsset=typeof m?.assetId==='string'&&/^s55-\d{2,3}-[a-z0-9-]+$/.test(m.assetId)&&m.assetId.startsWith(a.id+'-')&&m.articleId===a.id&&m.path==='assets/web/'+m.assetId+'.webp'&&release_nonempty(m.alt)&&release_nonempty(m.caption)&&Array.isArray(m.webPixels)&&m.webPixels.length===2&&m.webPixels.every(n=>Number.isInteger(n)&&n>0);
 const imageOk=!!safeAsset&&Array.isArray(a.mediaIds)&&a.mediaIds.length===1&&a.mediaIds[0]===m.assetId;
 if(!imageOk)errors.push('image');
 else {
  if(m.reviewStatus!=='approved')errors.push('imageReview');
  if(m.rightsStatus!=='approved-web')errors.push('rights');
  const evidence=m.webApproval||{};
  if(!release_nonempty(m.generationId)||evidence.generationId!==m.generationId||evidence.path!==m.path||!release_nonempty(evidence.recordId)||!release_onOrBefore(evidence.approvedAt,now))errors.push('imageEvidence');
  if(options.assetExists&&!options.assetExists(m.path))errors.push('assetFile');
 }
 if(!versionOk||!release_nonempty(proof.qaRecord)||!release_onOrBefore(proof.qaAt,now))errors.push('qa');
 if(!versionOk||!release_nonempty(proof.publicationRecord)||!release_onOrBefore(proof.authorizedAt,now))errors.push('authorization');
 if(!release_onOrBefore(a.publishedAt,now)||!release_onOrBefore(proof.authorizedAt,release_dateValue(a.publishedAt)))errors.push('date');
 return errors;
}
export function publicationReport(list,media,required,options={}){
 const all=Array.isArray(list)?list:[];
 const ids=[...new Set(required)];
 const rows=ids.map(id=>{const matches=all.filter(a=>a.id===id);const blockers=publicationBlockers(matches[0],media,options);if(matches.length>1)blockers.push('duplicate');return {id,ready:blockers.length===0,blockers};});
 return {required:ids.length,ready:rows.filter(r=>r.ready).length,passed:ids.length>0&&ids.length===required.length&&rows.every(r=>r.ready),rows};
}
// A future public-content build may use this allowlist, but this does not produce or deploy a site.
export function publicContent(list,media,required,options={}){
 const report=publicationReport(list,media,required,options);
 if(!report.passed)throw Error('公開条件未達。公開用データを出力できません。');
 return required.map(id=>{
  const a=list.find(x=>x.id===id),m=media[id];
  const fields=['id','title','category','unit','mode','question','choices','answer','levels','facts','assumptions','uncertainties','model','researchPrompt','publishedAt','version'];
  const out=Object.fromEntries(fields.filter(k=>a[k]!==undefined).map(k=>[k,a[k]]));
  out.levels={easy:a.levels.easy,standard:a.levels.standard,advanced:a.levels.advanced};
  out.sources=a.sources.map(s=>({title:s.title,url:s.url,note:s.note,checkedAt:s.checkedAt}));
  out.image={path:m.path,alt:m.alt,caption:m.caption,webPixels:m.webPixels};
  return JSON.parse(JSON.stringify(out));
 });
}
