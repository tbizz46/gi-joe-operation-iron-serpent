// The renderer reads the simulation's stride without advancing a render clock.
let cycle=0;
export function sampleActor(index,actor){
 const phase=actor.motion?.phase??0;
 if(actor.hero)cycle=phase;
 return {cycle:phase,duration:1};
}
export const characterStatus=()=>({ready:true,error:null,appearance:'original character designs',motion:'distance-driven stride',clip:'Run',cycle});
