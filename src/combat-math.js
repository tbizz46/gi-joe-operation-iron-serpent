import {vehicleHitCenters} from './vehicle-rigs.js';
import { hitHeight } from './movement.js';
export function bulletHits(entity,bullet,radius=29){
 if(entity.glider)return !entity.invulnerable&&Math.abs(bullet.lane-entity.ground)<38&&Math.abs(bullet.x-entity.x)<110&&Math.abs(bullet.y-(entity.y-55))<50;
 if(entity.vehicle)return !entity.invulnerable&&Math.abs(bullet.lane-entity.ground)<38&&vehicleHitCenters(entity).some(x=>Math.abs(bullet.x-x)<115)&&bullet.y>entity.y-215&&bullet.y<entity.y-12;
 return !entity.invulnerable&&Math.abs(bullet.lane-entity.ground)<25&&Math.abs(bullet.x-entity.x)<radius&&bullet.y>entity.y-hitHeight(entity)&&bullet.y<entity.y-10;
}
