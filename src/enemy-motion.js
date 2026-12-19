import {GUARD_GAP} from './dojo-contact.js';
import {updateGlider} from './cobra-forces.js';
import {syncTransport} from './vehicle-rigs.js';
import {advanceRunningGear} from './vehicle-wheels.js';
import {viewBounds} from './depth.js';
import {advanceMotion} from './motion-state.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const ENEMY_MOTION={
 24:{speed:180,jump:680,interval:3.4,range:350},
 25:{speed:180,jump:680,interval:3.6,range:420},
 26:{speed:145,jump:570,interval:4.7,range:330},
 27:{speed:155,jump:590,interval:4.5,range:290},
 3:{speed:244,jump:640,interval:2.9,range:75},
 4:{speed:105,jump:520,interval:4.8,range:450},
 5:{speed:115,jump:530,interval:5.1,range:230},
 15:{speed:110,jump:530,interval:4.9,range:470},
 16:{speed:155,jump:590,interval:4.1,range:550},
 17:{speed:150,jump:600,interval:3.9,range:420},
 18:{speed:170,jump:610,interval:3.7,range:360},
 19:{speed:130,jump:580,interval:4.3,range:440},
 20:{speed:145,jump:590,interval:4.4,range:245},
 21:{speed:205,jump:720,interval:3.2,range:85},
 22:{speed:155,jump:780,interval:3.8,range:100},
};
function advanceJump(enemy,dt,oldX){
  enemy.vy+=1750*dt;enemy.y=Math.min(enemy.ground,enemy.y+enemy.vy*dt);
  if(enemy.y>=enemy.ground){enemy.vy=0;enemy.flipTime=0;enemy.moveName=Math.abs(enemy.x-oldX)>dt*12?'RUN':'AIM';}
  else enemy.flipTime=Math.max(0,(enemy.flipTime||0)-dt);
}
// Finish a jump when the last visible target disappears into smoke.
// No new attacks, jumps or changes of direction until a target returns.
export function settleFighter(enemy,dt){
 enemy.vy??=0;
 advanceJump(enemy,dt,enemy.x);
 advanceMotion(enemy,0,dt,enemy.ground,0);
}
export function updateEnemyMotion(enemy,player,dt,worldWidth=3360){
 if(enemy.glider)return updateGlider(enemy,player,dt,worldWidth);
 if(enemy.scriptedMotion){enemy.run=enemy.rush?1:.2;enemy.air=Math.max(0,enemy.ground-enemy.y);return {running:!!enemy.rush,jumping:enemy.air>1,flipping:false};}
 const dojo=enemy.dojoGuard||enemy.power==='shadow';
 if(dojo&&enemy.melee){
  // Keep the acrobatics clock running through the longer sword moves.
  // A due flip begins on the first free frame after the feet unplant.
  if(enemy.jumpTimer!=null)enemy.jumpTimer=Math.max(0,enemy.jumpTimer-dt);
  settleFighter(enemy,dt);
  return {running:false,jumping:false,flipping:false};
 }
 const oldX=enemy.x,oldGround=enemy.ground??enemy.y;
 enemy.ground??=enemy.y;enemy.vy??=0;enemy.motionCounts??={run:0,jump:0,flip:0};
 const p=enemy.dojoGuard?{speed:210,jump:580,interval:3.8,range:78}:ENEMY_MOTION[enemy.sprite]||ENEMY_MOTION[5],stunned=enemy.stun>0||!!enemy.melee;
 const facing=player.x<enemy.x?-1:1;enemy.dir=facing;
 const view=enemy.arenaLeft==null?{left:120,right:worldWidth-120}:viewBounds(enemy.ground,enemy.arenaLeft-90,1440,90);
 const arenaLeft=Math.max(120,enemy.arenaLeft??120,view.left),arenaRight=Math.min(worldWidth-120,enemy.arenaRight??worldWidth-120,view.right);
 if(enemy.chariot){
  enemy.flightTime=(enemy.flightTime||0)+dt;const goal=clamp(player.x+Math.cos(enemy.flightTime*.6)*650,350,worldWidth-250);enemy.x+=clamp(goal-enemy.x,-210*dt,210*dt);enemy.hover=75+Math.sin(enemy.flightTime*2.1)*38;enemy.ground=clamp(enemy.ground+clamp(player.ground-enemy.ground,-75*dt,75*dt),520,735);enemy.y=enemy.ground;enemy.vy=0;
 }else if(enemy.vehicle){
  {const target=clamp(player.x+(enemy.attackSide??-facing)*480,Math.max(160,arenaLeft),Math.min(worldWidth-170,arenaRight));enemy.x=clamp(enemy.x+clamp(target-enemy.x,-130*(enemy.entering?1.6:1)*dt,130*(enemy.entering?1.6:1)*dt),enemy.entering?-2000:Math.max(160,arenaLeft),enemy.entering?worldWidth+2000:Math.min(worldWidth-170,arenaRight));}
  enemy.ground=clamp(enemy.ground+clamp(player.ground-enemy.ground,-35*dt,35*dt),500,745);enemy.y=enemy.ground;enemy.vy=0;
 }else{
  enemy.jumpTimer??=.8+(enemy.sprite%3)*.28;
  enemy.jumpTimer-=dt;
  const grounded=enemy.y>=enemy.ground-.5;
  if(grounded&&enemy.jumpTimer<=0&&!stunned&&!enemy.warning&&!enemy.entering){
   enemy.acrobatics=(enemy.acrobatics||0)+1;const flip=enemy.acrobatics%2===0;
   enemy.vy=-p.jump;enemy.jumpTimer=p.interval;enemy.flipDuration=p.jump*2/1750;enemy.flipTime=flip?enemy.flipDuration:0;
   enemy.motionCounts[flip?'flip':'jump']++;enemy.moveName=flip?'FLIP':'JUMP';
  }
  if(!stunned){
   const desired=clamp(player.x+(dojo?-facing*GUARD_GAP:(enemy.attackSide??-facing)*p.range),Math.max(140,arenaLeft),Math.min(worldWidth-140,arenaRight)),dx=desired-enemy.x;
   const running=Math.abs(dx)>(enemy.entering?3:dojo?4:35),flip=enemy.flipTime>0;
   if(running||flip){const direction=flip&&!dojo?facing:Math.sign(dx);enemy.x=clamp(enemy.x+direction*(dojo?Math.min(Math.abs(dx),p.speed*dt):(flip?185:p.speed*(enemy.entering?1.6:1))*dt),enemy.entering?-2000:arenaLeft,enemy.entering?worldWidth+2000:arenaRight);enemy.motionCounts.run++;}
   enemy.ground=clamp(enemy.ground+clamp(player.ground-enemy.ground,-p.speed*.55*dt,p.speed*.55*dt),500,745);
  }
  enemy.y+=enemy.ground-oldGround;advanceJump(enemy,dt,oldX);
 }
 if(enemy.vehicle&&!enemy.chariot){advanceRunningGear(enemy,oldX,oldGround);syncTransport(enemy);}
 if(enemy.entering&&enemy.x>=arenaLeft-4&&enemy.x<=arenaRight+4)enemy.entering=false;
 if(Math.abs(enemy.x-oldX)>dt*5)enemy.moveDir=Math.sign(enemy.x-oldX);
 advanceMotion(enemy,Math.hypot(enemy.x-oldX,enemy.ground-oldGround),dt,enemy.ground,enemy.x-oldX);
 return {running:enemy.run>.03,jumping:enemy.air>1,flipping:enemy.flipTime>0};
}
export function flipProgress(entity){return clamp(1-(entity.flipTime||0)/(entity.flipDuration||.8),0,.999);}
