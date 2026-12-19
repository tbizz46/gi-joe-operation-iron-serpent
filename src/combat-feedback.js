import {RECOIL_TIME} from './recoil.js';
import {weaponSocket} from './fighting-stance.js';
import {aimPose} from './target-pose.js';
export const GUN_GEOMETRY={grenade:{muzzle:66,frame:0,width:45,height:25},rifle:{muzzle:62,frame:0,width:52,height:25},heavy:{muzzle:104,frame:0,width:80,height:34},minigun:{muzzle:94,frame:1,width:83,height:49},launcher:{muzzle:104,frame:2,width:82,height:33}};
export function registerShot(entity,kind='rifle'){const geometry=GUN_GEOMETRY[kind]||GUN_GEOMETRY.rifle;entity.muzzleTime=kind==='launcher'?.16:.075;entity.firingWeapon=kind;entity.recoilTime=RECOIL_TIME;entity.braceTime=.38;return geometry;}
export const HIT_DURATION=.38;
export function registerHit(entity,dir=1){entity.hitTime=HIT_DURATION;entity.hitDirection=Math.sign(dir)||1;entity.hitsReceived=(entity.hitsReceived||0)+1;}
export function hitPose(entity,scale=1){if(!(entity.hitTime>0))return {x:0,y:0,flash:false};const progress=1-Math.max(0,entity.hitTime||0)/HIT_DURATION,wave=Math.sin(progress*Math.PI);return {x:(entity.hitDirection||1)*wave*16*scale,y:-wave*5*scale,flash:(entity.hitTime||0)>.24};}
export function tickCombatPose(entity,dt){for(const key of ['muzzleTime','braceTime','recoilTime','hitTime'])entity[key]=Math.max(0,(entity[key]||0)-dt);}
export function gunMuzzle(entity,kind='rifle',height=104,socket=weaponSocket(entity)){
 const g=GUN_GEOMETRY[kind]||GUN_GEOMETRY.rifle;
 if(socket){
  const overlay=kind!=='rifle'&&socket.carry!=null;
  const reach=overlay?socket.carry+g.muzzle*Math.cos(socket.angle):kind==='rifle'?socket.reach:g.muzzle+9;
  const rise=overlay?socket.carryRise-g.muzzle*Math.sin(socket.angle):socket.rise;
  return {x:entity.x+(entity.dir||1)*reach,y:entity.y-rise};
 }
 const angle=aimPose(entity).angle,reach=entity.vehicle?(entity.vehicleMuzzle??115):g.muzzle,offset=height-79;return{x:entity.x+(entity.dir||1)*(Math.cos(angle)*reach+((entity.hero||entity.sprite!=null)&&!entity.vehicle&&!entity.glider&&!entity.duck&&!entity.air?9:0)+Math.sin(angle)*offset),y:entity.y-79+Math.sin(angle)*reach-Math.cos(angle)*offset};}
export function createGunshot(entity,shot,height=104){
 registerShot(entity,shot.kind);const muzzle=gunMuzzle(entity,shot.kind,height),rocket=shot.kind==='launcher';
 // A launched grenade has one fixed arc. Other rounds stay at muzzle height.
 const arc=shot.kind==='grenade'?{gravity:650,vy:-135}:{vy:0};
 return{...muzzle,...arc,lane:entity.ground,vlane:0,vx:(entity.dir||1)*(rocket?720:shot.kind==='grenade'?620:1250),life:rocket?2.5:1.8,enemy:false,damage:shot.damage,weapon:shot.kind,grenade:shot.kind==='grenade',rocket};
}

export function newComicImpact(x,y,kind='hit',serial=0,ground=null){const explosive=kind==='explosion',metal=kind==='metal';return{x,y,ground,kind,frame:explosive?5:metal?4:3,word:explosive?'KRAKOOM!':metal?'CLANG!':['POW!','BAM!','WHAM!'][(serial+2)%3],life:explosive?.8:.65,max:explosive?.8:.65,angle:(serial%3-1)*.08};}
