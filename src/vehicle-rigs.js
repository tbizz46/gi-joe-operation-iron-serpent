import {widths} from './vehicle-scale.js';
// A towed gun and its tractor form one combat unit. The gun never has a
// separate drive/AI clock: the hitch fixes it to the carrier in either facing.
export const TOW_OFFSET=(widths.asp+widths.stinger)/2+14;
export function vehicleOperator(entity){
 if(entity.hero)return entity.hero;
 if(entity.chariot)return 'serpentor';
 return entity.vehicleType==='ferret'?'cobra-rider':entity.vehicleType==='asp'?'cobra-gunner':entity.vehicleType==='hiss'?'hiss-driver':'cobra-driver';
}
export function syncTransport(entity){
 if(entity.vehicleType!=='asp')return null;
 const dir=entity.dir||1;
 entity.transport={type:'stinger',operator:'cobra-driver',x:entity.x+dir*TOW_OFFSET,y:entity.y,ground:entity.ground,dir,wheelTravel:entity.wheelTravel||0,active:entity.hp>0};
 return entity.transport;
}
export function equipVehicle(entity){
 if(!entity.vehicle)return entity;
 entity.operator=vehicleOperator(entity);syncTransport(entity);return entity;
}
export function vehicleHitCenters(entity){return entity.vehicleType==='asp'?[entity.x,entity.x+(entity.dir||1)*TOW_OFFSET]:[entity.x];}
export function withinBlast(entity,x,lane,radius,laneRadius=110){return Math.abs(entity.ground-lane)<laneRadius&&vehicleHitCenters(entity).some(cx=>Math.abs(cx-x)<radius);}
