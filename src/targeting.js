// Facing follows targets, independently of movement direction. A soldier can
// retreat or strafe while keeping their rifle pointed toward the enemy.
export function nearestTarget(entity,enemies){
 let target=null,best=Infinity;
 for(const enemy of enemies){if(enemy.smokeTime>0||enemy.hp<=0||enemy.hidden||enemy.reserve||enemy.death)continue;const score=Math.hypot(enemy.x-entity.x,((enemy.ground??enemy.y)-(entity.ground??entity.y))*1.6);if(score<best){best=score;target=enemy;}}
 return target;
}
export function faceEnemy(entity,enemies){
 const target=nearestTarget(entity,enemies);
 if(target)trackTarget(entity,target,{turn:!entity.rollTime});else entity.aim=null;
 return target;
}
export function trackTarget(entity,target,{turn=true}={}){
 if(!target)return null;if(turn&&Math.abs(target.x-entity.x)>2)entity.dir=target.x<entity.x?-1:1;
 entity.aim={x:target.x,y:target.y-(target.glider?55:100),ground:target.ground??target.y};return target;
}
