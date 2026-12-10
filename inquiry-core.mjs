// Session-only, deterministic inquiry flow. No storage, network, or scoring history.
export function inquiryStart(){return {prediction:null,visited:[],checked:false};}
export function inquiryPredict(task,state,index){
 if(!Number.isInteger(index)||index<0||index>=task.choices.length||state.checked)return state;
 if(state.prediction===index)return state;
 return {prediction:index,visited:[],checked:false};
}
export function inquiryObserve(task,state,index){
 if(state.prediction===null||state.checked||!Number.isInteger(index)||index<0||index>=task.evidence.length||state.visited.includes(index))return state;
 return {...state,visited:[...state.visited,index]};
}
export function inquiryReady(task,state){return state.prediction!==null&&task.evidence.length>0&&task.evidence.every((_,i)=>state.visited.includes(i));}
export function inquiryCheck(task,state){return inquiryReady(task,state)&&!state.checked?{...state,checked:true}:state;}
export function inquiryOutcome(task,state){return state.checked&&inquiryReady(task,state)?{correct:state.prediction===task.answer,answer:task.choices[task.answer],reason:task.reason}:null;}
