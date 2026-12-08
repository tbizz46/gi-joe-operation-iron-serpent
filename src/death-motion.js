export function beginDeath(actor,{duration=2.05,air=false}={}){
 if(actor.death)return false;actor.death={time:0,duration,air,opacity:1,angle:0};actor.melee=null;actor.rollTime=0;actor.flipTime=0;actor.duck=false;actor.vy=Math.min(actor.vy||0,-110);return true;
}
export function tickDeath(actor,dt){
 const d=actor.death;if(!d)return false;d.time=Math.min(d.duration,d.time+dt);actor.vy=(actor.vy||0)+1400*dt;actor.y=Math.min(actor.ground,actor.y+actor.vy*dt);if(actor.y===actor.ground)actor.vy=0;
 const fall=Math.min(1,d.time/.7);d.angle=(actor.hitDirection||actor.dir||1)*Math.PI*.48*(fall*fall*(3-2*fall));d.opacity=Math.max(0,1-Math.max(0,d.time-d.duration*.52)/(d.duration*.48));if(d.time>=d.duration){actor.hidden=true;return true;}return false;
}
