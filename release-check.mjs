import fs from 'node:fs';
import {articles} from './data.mjs';
import {priorityIds} from './review.mjs';
import {mediaByArticle} from './media.mjs';
import {publicationReport,blockerLabels} from './publication.mjs';
const options={assetExists:path=>{
 try{const url=new URL(path,import.meta.url);const file=fs.lstatSync(url);if(!file.isFile()||file.isSymbolicLink())return false;
 const bytes=fs.readFileSync(url);return bytes.length>12&&bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP';}catch{return false;}
}};
const report=publicationReport(articles,mediaByArticle,priorityIds,options);
console.log(`先行10題の公開条件：${report.ready}/${report.required}`);
for(const r of report.rows)console.log(`${r.id}: ${r.blockers.map(k=>blockerLabels[k]).join(' / ')||'形式上通過'}`);
if(!report.passed){console.error('公開条件未達。公開用データの出力・本番反映は行いません。');process.exitCode=1;}
else console.log('形式上のゲート通過。実際の監修記録・実機QA・公開承認を担当者が確認すること。');
