// Normalized region geometry; crops show the same illustration, not new image data.
export function observationGeometry(region,pixels){
 if(!Array.isArray(region)||region.length!==4||!region.every(Number.isFinite)||!Array.isArray(pixels)||pixels.length!==2||!pixels.every(n=>Number.isInteger(n)&&n>0))return null;
 const [x,y,w,h]=region;
 if(x<0||y<0||w<.1||h<.1||x+w>1.000000001||y+h>1.000000001)return null;
 return {x:x*100,y:y*100,w:w*100,h:h*100,imageWidth:100/w,left:-x/w*100,top:-y/h*100,aspect:pixels[0]*w/(pixels[1]*h),sourceWidth:Math.floor(pixels[0]*w),sourceHeight:Math.floor(pixels[1]*h)};
}
export function observationItems(articleId,media,registry){
 const m=media?.[articleId];
 if(!m||m.articleId!==articleId||m.assetId!==articleId+'-main')return [];
 const records=registry?.[articleId]||[];
 return records.flatMap((r,i)=>{
  const g=observationGeometry(r.region,m.webPixels);
  return g&&typeof r.title==='string'&&r.title.trim()&&typeof r.prompt==='string'&&r.prompt.trim()?[{...r,index:i,geometry:g}]:[];
 });
}
