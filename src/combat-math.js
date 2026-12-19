import {widths,hullHeights} from './vehicle-scale.js';
import {vehicleHitCenters} from './vehicle-rigs.js';
import { hitHeight } from './movement.js';
export function bulletHits(entity,bullet,radius=29,vehicle=entity.vehicleType){
 if(entity.glider)return !entity.invulnerable&&Math.abs(bullet.lane-entity.ground)<38&&Math.abs(bullet.x-entity.x)<widths.glider*.41&&Math.abs(bullet.y-(entity.y-55))<64;
 if(entity.vehicle){
  if(entity.invulnerable||Math.abs(bullet.lane-entity.ground)>=38)return false;
  return vehicleHitCenters(entity).some((x,i)=>{
   const type=i?'stinger':vehicle;
   return Math.abs(bullet.x-x)<(type==='hiss' ? .37*widths.hiss : widths[type] ? .44*widths[type] : 115)
    &&bullet.y>entity.y-(hullHeights[type]??215)&&bullet.y<entity.y-12;
  });
 }
 return !entity.invulnerable&&Math.abs(bullet.lane-entity.ground)<25&&Math.abs(bullet.x-entity.x)<radius&&bullet.y>entity.y-hitHeight(entity)&&bullet.y<entity.y-10;
}
