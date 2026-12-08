import {depthScale} from './depth.js';
import { hitHeight } from './movement.js';
export function bulletHits(entity,bullet,radius=29){
 const scale=depthScale(entity.ground);
 if(entity.vehicle)return !entity.invulnerable&&Math.abs(bullet.lane-entity.ground)<38*scale&&Math.abs(bullet.x-entity.x)<115*scale&&bullet.y>entity.y-160*scale&&bullet.y<entity.y-12*scale;
 return !entity.invulnerable&&Math.abs(bullet.lane-entity.ground)<25*scale&&Math.abs(bullet.x-entity.x)<radius*scale&&bullet.y>entity.y-hitHeight(entity)*scale&&bullet.y<entity.y-10*scale;
}
