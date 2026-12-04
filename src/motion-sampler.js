// The uploaded example's rifle-run cadence, shared by all full-body atlases.
// Keeping the clock separate freezes animation on pause and staggers squadmates.
const duration=.7,speed=.92,actors=[];
let previous=0,delta=0,slot=0;
export function beginActors(time){delta=Math.max(0,Math.min(.1,time-previous));previous=time;slot=0;}
export function sampleActor(index){
 let actor=actors[slot];if(!actor||actor.index!==index)actor=actors[slot]={index,cycle:index*.11%duration};slot++;
 actor.cycle=(actor.cycle+delta*speed)%duration;
 return {cycle:actor.cycle,duration};
}
export const characterStatus=()=>({ready:true,error:null,appearance:'original character designs',motion:'full-body painted run cycle',clip:'Run',cycle:actors[0]?.cycle||0});
