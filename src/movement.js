import { MISSIONS } from './campaign.js';
import { advanceMotion } from './motion-state.js';
export const FLOOR_MIN=500,FLOOR_MAX=745,ROLL_DURATION=.55,ROLL_COOLDOWN=1.3;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export const isRolling=entity=>(entity.rollTime||0)>0;
export const hitHeight=entity=>isRolling(entity)?62:entity.duck?78:entity.boss?148:135;
export const muzzleHeight=entity=>entity.duck?51:104;
export function startRoll(entity,dx,dy){
 entity.rollTime=ROLL_DURATION;entity.rollCooldown=ROLL_COOLDOWN;
 entity.rollDX=dx;entity.rollDY=dy;entity.duck=false;
 if(dx)entity.dir=Math.sign(dx);
}
function jumpStep(entity,dt){
 entity.vy+=1750*dt;entity.y=Math.min(entity.ground,entity.y+entity.vy*dt);
 if(entity.y===entity.ground)entity.vy=0;
}
export function movePlayer(s,keys,dt,{jump=false,roll=false}={}){
 const oldX=s.x,oldGround=s.ground;
 s.rollCooldown=Math.max(0,(s.rollCooldown||0)-dt);
 let dx=Number(keys.has('d')||keys.has('ArrowRight'))-Number(keys.has('a')||keys.has('ArrowLeft'));
 let dy=Number(keys.has('s')||keys.has('ArrowDown'))-Number(keys.has('w')||keys.has('ArrowUp'));
 const length=Math.hypot(dx,dy)||1;dx/=length;dy/=length;
 const grounded=s.y>=s.ground-.5;
 s.duck=keys.has('c')&&grounded&&!isRolling(s);
 let rolled=false,jumped=false;
 if(roll&&grounded&&!isRolling(s)&&s.rollCooldown<=0){if(!dx&&!dy)dx=s.dir;startRoll(s,dx,dy);rolled=true;}
 const rolling=isRolling(s),speed=rolling?620:s.melee?105:s.duck?130:310;
 if(rolling){dx=s.rollDX;dy=s.rollDY;}else if(dx)s.dir=Math.sign(dx);
 if(dx)s.moveDir=Math.sign(dx);
 s.x=clamp(s.x+dx*speed*dt,100,s.worldWidth?s.worldWidth-100:s.stage===3?3360:s.stage===1?3230:1700);
 s.ground=clamp(s.ground+dy*speed*.75*dt,FLOOR_MIN,FLOOR_MAX);
 s.y+=s.ground-oldGround;
 if(jump&&grounded&&!s.duck&&!rolling){s.vy=-690;jumped=true;}
 jumpStep(s,dt);
 s.invulnerable=rolling&&ROLL_DURATION-s.rollTime<.38;
 s.rollTime=Math.max(0,(s.rollTime||0)-dt);
 advanceMotion(s,Math.hypot(s.x-oldX,s.ground-oldGround),dt,s.ground,s.x-oldX);
 return {jumped,rolled};
}
export function moveSquad(s,dt,rivals=null){
 for(const [i,mate] of s.squad.entries()){
  if(mate.hp===0||mate.death||mate.dead)continue;
  const oldX=mate.x,oldGround=mate.ground;
  mate.rollCooldown=Math.max(0,(mate.rollCooldown||0)-dt);
  if(mate.rollDelay>=0){mate.rollDelay=Math.max(0,mate.rollDelay-dt);if(mate.rollDelay===0&&mate.y>=mate.ground-.5){startRoll(mate,s.rollDX,s.rollDY);mate.rollDelay=-1;}}
  const rolling=isRolling(mate);
  if(rolling){mate.x+=mate.rollDX*620*dt;mate.ground+=mate.rollDY*620*.75*dt;}
  const rival=Array.isArray(rivals)?rivals[i]:rivals;
  const engage=rival&&rival.hp>0&&!rival.smokeTime&&!mate.smokeTime&&Math.abs(s.x-rival.x)<370&&!rolling;
  if(engage){
   const flank=rival.x+(i===0?-105:105);
   mate.x+=clamp(flank-mate.x,-265*dt,265*dt);
  }else mate.x+=(s.x-(i+1)*100-mate.x)*Math.min(1,dt*(rolling?4:9));
  mate.ground=clamp(mate.ground+((engage?rival.ground+(i===0?-16:16):s.ground+(i===0?14:-14))-mate.ground)*Math.min(1,dt*8),FLOOR_MIN,FLOOR_MAX);
  // Parking bays can be hundreds of pixels apart. Keep the squad at
  // a running pace as they return to their usual on-foot spacing.
  if(s.convoy?.deployed&&!rolling){
   const dx=mate.x-oldX,dy=mate.ground-oldGround;
   const distance=Math.hypot(dx,dy);
   if(distance>420*dt){
    mate.x=oldX+dx*420*dt/distance;
    mate.ground=oldGround+dy*420*dt/distance;
   }
  }
  mate.y+=mate.ground-oldGround;
  if(Math.abs(mate.x-oldX)>dt*12){mate.dir=s.dir;mate.moveDir=Math.sign(mate.x-oldX);}
  mate.duck=s.duck&&!rolling&&mate.y>=mate.ground-.5;
  if(mate.jumpDelay>=0){mate.jumpDelay=Math.max(0,mate.jumpDelay-dt);if(mate.jumpDelay===0&&mate.y>=mate.ground-.5&&!rolling){mate.vy=-650;mate.jumpDelay=-1;}}
  jumpStep(mate,dt);mate.rollTime=Math.max(0,(mate.rollTime||0)-dt);
  advanceMotion(mate,Math.hypot(mate.x-oldX,mate.ground-oldGround),dt,mate.ground,mate.x-oldX);
 }
}
