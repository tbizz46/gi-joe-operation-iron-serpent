import {projectPoint} from './depth.js';

export function releaseStar(actor,enemy,damage){
 const dir=actor.dir||1;
 return {x:actor.x+dir*85,y:actor.y-107,lane:actor.ground,vx:dir*(enemy?525:780),
  enemy,damage,age:0,counts:actor.meleeCounts};
}

// Sweep the whole travelled segment. Targets can jump, duck, change
// lanes or vanish, but nothing steers the star after it leaves the hand.
export function advanceStar(star,dt,targets,width,hit){
 const from=star.x,dir=Math.sign(star.vx);
 star.age+=dt;star.x+=star.vx*dt;
 let nearest=null,first=Infinity;
 for(const a of targets){
  if(a.hidden||a.reserve||a.death||a.hp<=0||a.smokeTime>0||a.rollTime>0||a.duck)continue;
  if(Math.abs(a.ground-star.lane)>25)continue;
  const height=projectPoint(a.x,a.y,a.ground).y-projectPoint(star.x,star.y,star.lane).y;
  if(height<12||height>154)continue;
  const distance=(a.x-from)*dir;
  if(distance>=-26&&distance<first&&(a.x-star.x)*dir<=26){
   nearest=a;first=distance;
  }
 }
 if(nearest){
  if(hit(nearest,star.damage,nearest.x,nearest.y-100,dir)!==false)star.counts.hits++;
  return false;
 }
 return star.x>0&&star.x<width&&star.age<3;
}
