import {articles,isPublicArticle} from './data.mjs';
import {priorityIds} from './review.mjs';
const required=priorityIds.map(id=>articles.find(a=>a.id===id));
const ready=required.filter(a=>a&&isPublicArticle(a));
if(ready.length!==priorityIds.length){console.error(`公開条件未達：先行10題の承認・画像・出典・公開日時を満たす記事 ${ready.length}/${priorityIds.length}。開発プレビューのみ。`);process.exit(1)}
console.log('先行10題の形式上のゲート通過。実機QA・監修・公開承認を別途確認すること。');
