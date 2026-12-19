import {projectPoint} from './depth.js';

import {widths} from './vehicle-scale.js';
import {vehicleHitCenters} from './vehicle-rigs.js';

const handOffset=85;
export function releaseStar(actor,enemy,damage){
 const dir=actor.dir||1;
 return {x:actor.x+dir*handOffset,y:actor.y-107,lane:actor.ground,vx:dir*(enemy?525:780),
  enemy,damage,age:0,counts:actor.meleeCounts};
}

// Sweep the whole travelled segment. Targets can jump, duck, change
// lanes or vanish, but nothing steers the star after it leaves the hand.
export function advanceStar(star,dt,targets,width,hit){
 const dir=Math.sign(star.vx);
 // Allow point-blank contact between the body and the outstretched hand.
 const from=star.x-(star.age===0?dir*handOffset:0);
 star.age+=dt;star.x+=star.vx*dt;
 let nearest=null,first=Infinity,impactX;
 for(const a of targets){
  if(a.invulnerable||a.hidden||a.reserve||a.death||a.hp<=0||a.smokeTime>0||a.rollTime>0||a.duck)continue;
  if(Math.abs(a.ground-star.lane)>25)continue;
  const height=projectPoint(a.x,a.y,a.ground).y-projectPoint(star.x,star.y,star.lane).y;
  if(height<12||height>154)continue;
  // Include the tractor as well as its gun on convoy missions.
  const centers=a.vehicle?vehicleHitCenters(a):[a.x];
  for(const [i,x] of centers.entries()){
   const type=i?'stinger':a.vehicleType;
   const radius=a.vehicle?(widths[type]||260)*.4:26;
   const distance=(x-from)*dir;
   if(distance>=-radius&&distance-radius<first&&(x-star.x)*dir<=radius){
    nearest=a;impactX=x;first=distance-radius;
   }
  }
 }
 if(nearest){
  if(hit(nearest,star.damage,impactX,nearest.y-100,dir)!==false)star.counts.hits++;
  return false;
 }
 return star.x>0&&star.x<width&&star.age<3;
}
