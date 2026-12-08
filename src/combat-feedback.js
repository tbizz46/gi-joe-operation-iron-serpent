import {depthScale} from './depth.js';
export const GUN_GEOMETRY={rifle:{muzzle:62,frame:0,width:52,height:25},heavy:{muzzle:104,frame:0,width:80,height:34},minigun:{muzzle:94,frame:1,width:83,height:49},launcher:{muzzle:104,frame:2,width:82,height:33}};
export function registerShot(entity,kind='rifle'){const geometry=GUN_GEOMETRY[kind]||GUN_GEOMETRY.rifle;entity.muzzleTime=kind==='launcher'?.16:.075;entity.firingWeapon=kind;entity.recoilTime=.1;return geometry;}
export function registerHit(entity,dir=1){entity.hitTime=.23;entity.hitDirection=Math.sign(dir)||1;entity.hitsReceived=(entity.hitsReceived||0)+1;}
export function tickCombatPose(entity,dt){for(const key of ['muzzleTime','recoilTime','hitTime'])entity[key]=Math.max(0,(entity[key]||0)-dt);}
export function gunMuzzle(entity,kind='rifle',height=104){const g=GUN_GEOMETRY[kind]||GUN_GEOMETRY.rifle;const scale=depthScale(entity.ground);return{x:entity.x+(entity.dir||1)*(entity.vehicle?115:g.muzzle)*scale,y:entity.y-height*scale};}
export function createGunshot(entity,shot,height=104){
 registerShot(entity,shot.kind);const muzzle=gunMuzzle(entity,shot.kind,height),rocket=shot.kind==='launcher';
 return{...muzzle,lane:entity.ground,vx:(entity.dir||1)*(rocket?720:1250),life:rocket?2.5:1.8,enemy:false,damage:shot.damage,weapon:shot.kind,rocket};
}
