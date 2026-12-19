// A round only knows its origin, direction and speed. Elevation and lane are
// fixed at release. Only the separate grenade pickup has an arcing flight.
export function advanceProjectile(shot,dt){
 if(shot.grenade&&shot.gravity){
  shot.vy+=shot.gravity*dt;
  shot.y+=shot.vy*dt;
 }
 shot.x+=shot.vx*dt;
 shot.life-=dt;
 if(shot.lane<495||shot.lane>750)shot.life=0;
}

// A thrown grenade stays in its release lane. Resolve the exact instant
// of ground contact so the bounce doesn't depend on the display rate.
export function throwGrenade(a){
 const dir=a.dir||1;
 return {x:a.x+dir*39,y:a.y-(a.duck?54:98),lane:a.ground,
  vx:dir*605,vy:-370,life:1.1,spin:dir*14,angle:dir*.45,bounces:0};
}
export function advanceGrenade(b,dt){
 let remaining=Math.min(dt,b.life);
 b.life=Math.max(0,b.life-dt);
 const floor=b.lane-11,gravity=1150;
 while(remaining>0){
  const toFloor=(Math.sqrt(b.vy**2+2*gravity*Math.max(0,floor-b.y))-b.vy)/gravity;
  const step=Math.min(remaining,toFloor);
  b.x+=b.vx*step;b.angle+=b.spin*step;
  b.y+=b.vy*step+gravity*step*step/2;b.vy+=gravity*step;
  remaining-=step;
  if(step<toFloor)break;
  b.y=floor;b.vx*=.62;b.vy*=-.34;b.spin*=.71;b.bounces++;
  if(Math.abs(b.vy)<45){
   b.vy=0;b.vx=0;b.spin=0;
   break;
  }
 }
}
