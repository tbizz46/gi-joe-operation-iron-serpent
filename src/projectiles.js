// Lane and height travel together, so a shot can fly into or out of the scene.
export function aimProjectile(shot,target,height=100){
 const dx=target.x-shot.x;if(dx*shot.vx<=0)return shot;
 const seconds=Math.max(.12,Math.abs(dx/shot.vx));
 shot.vlane=(target.ground-shot.lane)/seconds;
 shot.vy=(target.y-height-shot.y)/seconds;return shot;
}
export function advanceProjectile(shot,dt){
 if(shot.gravity)shot.vy=(shot.vy||0)+shot.gravity*dt;
 shot.x+=shot.vx*dt;shot.y+=(shot.vy||0)*dt;shot.lane+=(shot.vlane||0)*dt;shot.life-=dt;
 if(shot.lane<495||shot.lane>750)shot.life=0;
}
