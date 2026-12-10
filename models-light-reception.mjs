// Ideal receiver, not an eye or a vision prediction: 100 arbitrary equal-energy units.
export function lightReception(absorption){
 if(!Number.isFinite(absorption)||absorption<0||absorption>100)throw new RangeError('受光部の吸収率: 0–100');
 return {incident:100,absorbed:absorption,transmitted:100-absorption};
}
