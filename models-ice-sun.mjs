// Reusable numerical model foundation; the complete development app is managed separately.
const c=299792.458;
function bounded(v,min,max,name){if(!Number.isFinite(v)||v<min||v>max)throw new RangeError(name);return v}
// Idealized freshwater comparison with a fixed vessel cross-section of 100 cm².
export function iceWaterLevel(grams){bounded(grams,0,100,'氷の質量');return {massG:grams,areaCm2:100,displacedMl:grams,meltwaterMl:grams,floatingRiseMm:0,landRiseMm:grams/10}}
// Hypothetical stop in light emission. No prediction of temperature or gravity.
export function sunlightDelay(seconds){bounded(seconds,0,600,'光が止まってからの時間');const distanceKm=149600000,arrivalSeconds=distanceKm/c;return {distanceKm,arrivalSeconds,elapsedSeconds:seconds,progress:Math.min(1,seconds/arrivalSeconds),arrived:seconds>=arrivalSeconds,remainingSeconds:Math.max(0,arrivalSeconds-seconds)}}
