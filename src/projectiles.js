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
