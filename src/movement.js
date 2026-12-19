import {GUARD_GAP} from './dojo-contact.js';
import {travelInput} from './steering.js';
import {DOJO,bladeAttack} from './ninja.js';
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
 if(entity.flipTime)entity.flipTime=entity.y===entity.ground?0:Math.max(0,entity.flipTime-dt);
}
export function movePlayer(s,keys,dt,{jump=false,roll=false,width=s.worldWidth}={}){
 const oldX=s.x,oldGround=s.ground;
 s.rollCooldown=Math.max(0,(s.rollCooldown||0)-dt);
 let {dx,dy}=travelInput(keys);
 const grounded=s.y>=s.ground-.5;
 if((s.stage===DOJO&&s.melee)||bladeAttack(s)){
  dx=dy=0;jump=roll=false;
 }
 s.duck=keys.has('c')&&grounded&&!isRolling(s);
 let rolled=false,jumped=false;
 if(roll&&grounded&&!isRolling(s)&&s.rollCooldown<=0){if(!dx&&!dy)dx=s.dir;const n=Math.hypot(dx,dy);startRoll(s,dx/n,dy/n);rolled=true;}
 const rolling=isRolling(s);
 if(jump&&grounded&&!s.duck&&!rolling){
  s.vy=-690;jumped=true;
  const magnitude=Math.hypot(dx,dy);
  if(magnitude&&!s.melee&&!s.specialTime){
   // Lock the launch vector through landing, even if the mouse crosses
   // the actor or auto-facing acquires a target behind the player.
   s.flipDX=dx/magnitude;s.flipDY=dy/magnitude;
   s.flipTime=s.flipDuration=-2*s.vy/1750;
  }
 }
 if(s.flipTime){dx=s.flipDX;dy=s.flipDY;}
 const speed=rolling?620:s.flipTime?410:s.melee?105:s.duck?130:310;
 if(rolling){dx=s.rollDX;dy=s.rollDY;}else if(dx)s.dir=Math.sign(dx);
 if(dx)s.moveDir=Math.sign(dx);
 s.x=clamp(s.x+dx*speed*dt,100,width?width-100:s.stage===3?3360:s.stage===1?3230:1700);
 s.ground=clamp(s.ground+dy*speed*.75*dt,FLOOR_MIN,FLOOR_MAX);
 s.y+=s.ground-oldGround;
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
  if(mate.flipTime){
   // A change of leader during a flip must not teleport the outgoing Joe.
   movePlayer(mate,new Set(),dt,{width:s.worldWidth});
   continue;
  }
  mate.rollCooldown=Math.max(0,(mate.rollCooldown||0)-dt);
  if((s.stage===DOJO&&mate.melee)||bladeAttack(mate)){
   mate.duck=false;mate.jumpDelay=mate.rollDelay=-1;mate.rollTime=0;
   jumpStep(mate,dt);advanceMotion(mate,0,dt,mate.ground,0);
   continue;
  }
  if(mate.rollDelay>=0){mate.rollDelay=Math.max(0,mate.rollDelay-dt);if(mate.rollDelay===0&&mate.y>=mate.ground-.5){startRoll(mate,s.rollDX,s.rollDY);mate.rollDelay=-1;}}
  const rolling=isRolling(mate);
  if(rolling){mate.x+=mate.rollDX*620*dt;mate.ground+=mate.rollDY*620*.75*dt;}
  const rival=Array.isArray(rivals)?rivals[i]:rivals;
  const engage=rival&&rival.hp>0&&!rival.smokeTime&&!mate.smokeTime&&(s.stage===DOJO||Math.abs(s.x-rival.x)<370)&&!rolling;
  if(engage){
   const flank=rival.x+(s.stage===DOJO?Math.sign(mate.x-rival.x)*GUARD_GAP:i===0?-105:105);
   mate.x+=clamp(flank-mate.x,-265*dt,265*dt);
  }else mate.x+=(s.x-(i+1)*100-mate.x)*Math.min(1,dt*(rolling?4:9));
  mate.ground=clamp(mate.ground+((engage?rival.ground+(s.stage===DOJO?0:i===0?-16:16):s.ground+(i===0?14:-14))-mate.ground)*Math.min(1,dt*8),FLOOR_MIN,FLOOR_MAX);
  // Bound regrouping speed when a ninja vanishes or vehicles are parked
  // far apart. A sudden target change must not slide a Joe across the room.
  if((s.convoy?.deployed||s.stage===DOJO)&&!rolling){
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
