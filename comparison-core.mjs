import {tunnel,clock} from './models.mjs';
// These checkpoints use the very same ideal models as the existing experiment.
// They are neither observational data nor predictions for a real trip.
export const tunnelCheckpoints=Object.freeze([0,25,50,75,100]);
export const clockCheckpoints=Object.freeze([1.05,2,3,5,10]);
export function comparisonRows(model){
 if(model==='tunnel')return tunnelCheckpoints.map((input,i)=>{
  const x=tunnel(input);
  return {input,label:['出発','途中（出発側）','中心','途中（反対側）','到着'][i],timeMin:x.timeMin,positionKm:Math.abs(x.positionKm)<1e-8?0:x.positionKm,speedKmSec:Math.abs(x.speedKmSec)<1e-8?0:x.speedKmSec,gravityRatio:Math.abs(x.gravityRatio)<1e-12?0:x.gravityRatio,direction:i===2?'なし':i<2?'反対側へ':'出発側へ'};
 });
 if(model==='clock')return clockCheckpoints.map(input=>({input,...clock(input)}));
 return [];
}
export function comparisonIsCurrent(input,current){return Number.isFinite(input)&&Number.isFinite(current)&&Math.abs(input-current)<1e-8;}
