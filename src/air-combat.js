import {widths,parkedY,sillRise,airPorts as port} from './vehicle-scale.js';
import {advanceMotion} from './motion-state.js';
import {RECOIL_TIME} from './recoil.js';
import {depthScale,viewBounds,projectPoint} from './depth.js';
import {advanceProjectile} from './projectiles.js';
export const AIRFIELD_X=3000,RATTLER_WORLD_X=3520,CRAFT_MAX_HP=220,RATTLER_MAX_HP=6800;
export const FLIGHT_BOUNDS={left:widths.tomahawk/2+18,right:790,top:210,bottom:625};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,screenY(a)-screenY(b));
export const flightMoves=[
 {name:'Overdrive',cooldown:12,detail:'Fire the cannon automatically at double speed for three seconds.'},
 {name:'Air screen',cooldown:8,detail:'Clear hostile fire and gain a second of protection.'},
 {name:'Repair',cooldown:16,detail:'Recover up to 60 hull points and gain two seconds of protection.'},
 {name:'Triple salvo',cooldown:9,detail:'Launch three rockets in a straight line.'}
];
export function createEncounter({airborne=false}={}){
 return {phase:airborne?'flight':'foot',time:0,boardTime:0,crewAboard:airborne?3:0,launchTime:0,destroyTime:0,projectiles:[],effects:[],events:[],serial:0,
  craft:{cooldowns:flightMoves.map(()=>0),overdrive:0,x:350,y:450,lane:650,altitude:200,dir:1,vx:0,vy:0,hp:CRAFT_MAX_HP,max:CRAFT_MAX_HP,gunCooldown:0,missileCooldown:0,flareCooldown:0,protection:airborne?1.4:0,damage:0,shotsFired:0,missilesFired:0,flaresUsed:0},
  rattler:{x:1160,y:365,lane:650,dir:-1,hitTime:0,hp:RATTLER_MAX_HP,max:RATTLER_MAX_HP,gunTimer:2.3,missileTimer:4.5,lockTime:0,phase:'STRAFING',shotsFired:0,missilesFired:0},groundGun:1.4,groundMissile:3.5};
}
export function canBoard(enc,player){return enc.phase==='foot'&&Math.abs(player.x-AIRFIELD_X)<180&&Math.abs(player.ground-650)<100&&Math.abs(player.y-player.ground)<3;}
export function beginBoarding(enc,player,squad,camera=0){
 if(!canBoard(enc,player))return false;
 enc.phase='boarding';enc.boardTime=0;enc.projectiles=[];
 enc.launchX=AIRFIELD_X-camera;
 enc.boardStart=[player,...squad].filter(e=>e.hp!==0&&!e.death&&!e.dead).map(e=>{
  e.rollTime=0;e.specialTime=0;e.melee=null;e.flipTime=0;e.aim=null;e.smokeTime=0;
  e.muzzleTime=0;e.vy=0;e.duck=false;
  return {x:e.x,ground:e.ground,lift:Math.max(0,e.ground-(e.y??e.ground))};
 });
 enc.events.push({type:'board',x:enc.launchX,y:600});return true;
}
const smooth=t=>clamp(t,0,1)**2*(3-2*clamp(t,0,1));
export function updateBoarding(enc,player,squad,dt){
 if(enc.phase==='boarding'){
  enc.boardTime+=dt;enc.crewAboard=0;
  const crew=[player,...squad].filter(e=>e.hp!==0&&!e.death&&!e.dead);
  crew.forEach((e,i)=>{
   const t=enc.boardTime-i*.39,start=enc.boardStart[i];
   const prevX=e.x,prevLane=e.ground;
   const run=smooth(t/.60),step=smooth((t-.60)/.52);
   const door=AIRFIELD_X-112;
   e.x=start.x+(door-start.x)*run+step*72;
   e.ground=start.ground+(650-start.ground)*run;
   const lift=start.lift*(1-run)+sillRise*step+Math.sin(step*Math.PI)*17;
   e.y=e.ground-lift;
   e.dir=run<.96&&start.x>door?-1:1;
   e.duck=t>.52;e.vy=step>0&&step<1?-320:0;
   advanceMotion(e,Math.hypot(e.x-prevX,e.ground-prevLane),dt,e.ground,e.x-prevX);
   e.hidden=step>=1;e.climb=e.hidden?0:step;
   if(e.hidden){e.duck=false;e.air=0;e.run=0;e.motion=null;}
   if(e.hidden)enc.crewAboard++;
  });
  if(enc.crewAboard===crew.length){
   enc.phase='launching';enc.launchTime=0;enc.pullback=0;
   enc.craft.x=enc.launchX;enc.craft.y=parkedY;
   enc.events.push({type:'board',x:enc.craft.x,y:enc.craft.y});
  }
 }else if(enc.phase==='launching'){
  enc.launchTime+=dt;
  const t=clamp(enc.launchTime/1.35,0,1),ease=enc.pullback=smooth(t);
  enc.craft.x=enc.launchX+(350-enc.launchX)*ease;
  enc.craft.y=parkedY+(450-parkedY)*ease-86*Math.sin(t*Math.PI);
  if(t>=1){enc.phase='flight';enc.craft.protection=1.4;enc.rattler.gunTimer=1.6;enc.rattler.missileTimer=3;enc.events.push({type:'takeoff',x:enc.craft.x,y:enc.craft.y});}
 }
}
function projectile(enc,{x,y,vx,team,kind='bullet',damage=5,life=4,lane=650}){
 const p={id:++enc.serial,x,y,vx,vy:0,team,kind,damage,life,homing:0,lane,vlane:0,age:0};
 enc.projectiles.push(p);
 return p;
}
// Keep the approach run independent of the player's position. The jet
// itself changes height between passes, never the rounds already in flight.
export function approachPose(time){
 const lane=625+100*Math.sin(time*.95);
 return {x:RATTLER_WORLD_X,lane,y:lane-165};
}
const screenY=p=>projectPoint(p.x,p.y,p.lane).y;
function event(enc,type,x,y,ground=null,size,wreck){
 if(type==='gun'||type==='enemy-gun'){
  const aircraft=type==='gun'?enc.craft:enc.rattler;
  aircraft.recoilTime=RECOIL_TIME;
  aircraft.firingWeapon='heavy';
 }
 enc.events.push({type,x,y,ground,size,wreck});
}
function blast(enc,x,y,size=50,color='orange',ground=null,wreck){enc.effects.push({x,y,size,color,ground,life:.55,max:.55});event(enc,size>=40?'explosion':'impact',x,y,ground,size,wreck);}
function moveProjectiles(enc,dt,ground=false){
 for(const p of enc.projectiles){
  advanceProjectile(p,dt);p.age+=dt;
  if(p.life<=0)continue;
  const r=enc.rattler;
  if(!ground&&p.team==='friendly'&&r.hp>0&&Math.abs(p.x-r.x)<widths.rattler*.41&&Math.abs(screenY(p)-screenY(r))<widths.rattler*.17){
   const critical=Math.hypot(p.x-(r.x+(r.dir||-1)*120),screenY(p)-screenY(r)-10)<42;
   enc.rattler.hp=Math.max(0,enc.rattler.hp-p.damage*(critical?1.5:1));enc.rattler.hitTime=.1;event(enc,'rattler-hit',p.x,p.y,enc.rattler.lane);p.life=0;
   if(p.kind==='missile')blast(enc,p.x,p.y,65,'orange',enc.rattler.lane);else enc.effects.push({x:p.x,y:p.y,ground:enc.rattler.lane,size:9,color:'lime',life:.12,max:.12});
  }
  if(!ground&&p.team==='enemy'&&enc.rattler.hp>0&&enc.craft.protection<=0&&enc.craft.damage<=0&&Math.abs(p.x-enc.craft.x)<widths.tomahawk*.29&&Math.abs(screenY(p)-screenY(enc.craft))<widths.tomahawk*.108){
   enc.craft.hp=Math.max(0,enc.craft.hp-Math.max(1,Math.round(p.damage*(enc.incoming??1))));enc.craft.damage=.16;event(enc,'craft-hit',p.x,p.y,enc.craft.lane);p.life=0;blast(enc,p.x,p.y,p.kind==='missile'?45:14,'red',enc.craft.lane);
  }
 }
 enc.projectiles=enc.projectiles.filter(p=>p.life>0&&p.y>-180&&p.y<1050&&p.x> -300&&(ground||p.x<1650));
 for(const effect of enc.effects)effect.life-=dt;enc.effects=enc.effects.filter(e=>e.life>0);
}
export function updateGroundSiege(enc,player,dt){
 enc.rattler.recoilTime=Math.max(0,(enc.rattler.recoilTime||0)-dt);
 enc.time+=dt;
 if(player.x>2380){
  const {x,y,lane}=approachPose(enc.time);
  enc.groundGun-=dt;enc.groundMissile-=dt;
  if(enc.groundGun<=0){
   projectile(enc,{x:x-port.jetX,y:y+port.jetY,lane,vx:-380,team:'enemy',damage:7});
   enc.rattler.shotsFired++;enc.groundGun=.65;
   event(enc,'enemy-gun',x-port.jetX,y+port.jetY,lane);
  }
  if(enc.groundMissile<=0){
   projectile(enc,{x:x+20,y:y+72,lane,vx:-320,team:'enemy',kind:'missile',damage:18,life:5});
   enc.rattler.missilesFired++;enc.groundMissile=3.7;
   event(enc,'warning',x+20,y+72,lane);
  }
 }
 moveProjectiles(enc,dt,true);
 let damage=0;
 if(!player.invulnerable&&player.damage<=0){
  const height=player.duck?78:player.rollTime>0?62:135;
  for(const p of enc.projectiles)if(p.team==='enemy'&&Math.abs(p.lane-player.ground)<30&&Math.abs(p.x-player.x)<28&&p.y>player.y-height&&p.y<player.y-5){damage=p.damage;p.life=0;blast(enc,p.x,p.y,p.kind==='missile'?50:30,'orange',p.lane);break;}
 }
 return damage;
}
function launchRocket(enc,offset=0,damage=430){
 const c=enc.craft,x=c.x-c.dir*(offset-port.podX),y=c.y+port.podY;
 projectile(enc,{x,y,vx:c.dir*720,team:'friendly',kind:'missile',damage,lane:c.lane});
 c.missilesFired++;
 if(!offset)event(enc,'missile',x,y,c.lane);
}
// Flight powers have their own recharge timers, independent of foot combat.
export function useFlightMove(enc,i){
 const c=enc.craft;
 if(enc.phase!=='flight'||!flightMoves[i]||c.hp<=0||c.cooldowns[i]>0)return false;
 c.cooldowns[i]=flightMoves[i].cooldown;
 if(i===0)c.overdrive=3;
 if(i===1){
  for(const p of enc.projectiles)if(p.team==='enemy')blast(enc,p.x,p.y,p.kind==='missile'?40:22,'orange',p.lane);
  enc.projectiles=enc.projectiles.filter(p=>p.team!=='enemy');
  c.protection=Math.max(c.protection,1);
  event(enc,'flare',c.x,c.y,c.lane);
 }
 if(i===2){
  c.hp=Math.min(c.max,c.hp+60);
  c.protection=Math.max(c.protection,2);
  for(let j=-2;j<=2;j++)blast(enc,c.x+j*48,c.y,17,'lime',c.lane);
 }
 if(i===3){
  for(let j=0;j<3;j++)launchRocket(enc,j*54,300);
  c.salvoFlash=.16;
 }
 return true;
}
export function updateAirBattle(enc,keys,dt,{fire=false,missile=false,flares=false}={}){
 enc.time+=dt;const c=enc.craft,r=enc.rattler;
 for(const a of [c,r])a.recoilTime=Math.max(0,(a.recoilTime||0)-dt);
 if(enc.phase==='victory'){
  enc.destroyTime+=dt;
  for(const e of enc.effects)e.life-=dt;enc.effects=enc.effects.filter(e=>e.life>0);return;
 }
 if(enc.phase!=='flight')return;
 for(let i=0;i<c.cooldowns.length;i++)c.cooldowns[i]=Math.max(0,c.cooldowns[i]-dt);
 c.overdrive=Math.max(0,c.overdrive-dt);
 c.salvoFlash=Math.max(0,(c.salvoFlash||0)-dt);
 r.muzzleTime=Math.max(0,(r.muzzleTime||0)-dt);
 // Hold the pass level while the warning is displayed. The volley is
 // telegraphed by the aircraft's own position, independent of the pilot.
 if(r.lockTime<=0)r.pathTime=(r.pathTime||0)+dt;
 const t=r.pathTime||0;
 r.x=1140+Math.sin(t*.65)*105;
 r.lane=650+Math.sin(t*.65)*75;
 r.y=r.lane-(260+Math.sin(t*.9)*90);
 r.dir=c.x<r.x?-1:1;c.dir=r.x<c.x?-1:1;const rv=viewBounds(r.lane,0,1440,widths.rattler/2*depthScale(r.lane)+18);r.x=clamp(r.x,rv.left,rv.right);r.hitTime=Math.max(0,r.hitTime-dt);
 c.gunCooldown=Math.max(0,c.gunCooldown-dt);c.missileCooldown=Math.max(0,c.missileCooldown-dt);c.flareCooldown=Math.max(0,c.flareCooldown-dt);c.protection=Math.max(0,c.protection-dt);c.damage=Math.max(0,c.damage-dt);
 let dx=Number(keys.has('d')||keys.has('ArrowRight'))-Number(keys.has('a')||keys.has('ArrowLeft')),dy=Number(keys.has('s')||keys.has('ArrowDown'))-Number(keys.has('w')||keys.has('ArrowUp'));
 const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;
 c.vx+=(dx*370-c.vx)*Math.min(1,dt*7);c.vy+=(dy*285-c.vy)*Math.min(1,dt*7);
 c.x=clamp(c.x+c.vx*dt,FLIGHT_BOUNDS.left,FLIGHT_BOUNDS.right);c.lane=clamp((c.lane??650)+c.vy*dt,500,745);const climb=Number(keys.has(' '))-Number(keys.has('c'));c.altitude=clamp((c.altitude??200)+climb*150*dt,120,310);c.y=clamp(c.lane-c.altitude,FLIGHT_BOUNDS.top,FLIGHT_BOUNDS.bottom);const visible=viewBounds(c.lane,0,1440,widths.tomahawk/2*depthScale(c.lane)+18);c.x=clamp(c.x,Math.max(FLIGHT_BOUNDS.left,visible.left),Math.min(FLIGHT_BOUNDS.right,visible.right));
 if((fire||c.overdrive>0)&&c.gunCooldown<=0){for(const offset of[-7,7])projectile(enc,{x:c.x+c.dir*port.gunX,y:c.y+port.gunY+offset,vx:c.dir*1100,vy:0,team:'friendly',damage:22,lane:c.lane});c.shotsFired+=2;c.gunCooldown=c.overdrive>0?.05:.1;event(enc,'gun',c.x+c.dir*port.gunX,c.y+port.gunY,c.lane);}
 if(missile&&c.missileCooldown<=0){launchRocket(enc);c.missileCooldown=1.1;}
 if(flares&&c.flareCooldown<=0){
  c.flareCooldown=3;c.protection=Math.max(c.protection,.45);c.flaresUsed++;
  for(const p of enc.projectiles)if(p.team==='enemy'&&p.kind==='missile'){if(distance(p,c)<520){p.life=0;blast(enc,p.x,p.y,40,'orange',p.lane);}}
  for(let i=0;i<8;i++)enc.effects.push({x:c.x-110-i*15,y:c.y+Math.sin(i*2)*45,ground:c.lane,size:18,color:'lime',life:.8,max:.8});r.lockTime=0;event(enc,'flare',c.x,c.y);
 }
 r.phase=r.hp/r.max>.65?'STRAFING':r.hp/r.max>.3?'MISSILE SWARM':'AFTERBURNER';
 r.gunTimer-=dt;r.missileTimer-=dt;
 if(r.gunTimer<=0){
  for(const offset of [-7,7]){
   projectile(enc,{x:r.x-port.jetX,y:r.y+port.jetY+offset,lane:r.lane,vx:r.phase==='AFTERBURNER'?-490:-420,team:'enemy'});
  }
  r.muzzleTime=.09;r.shotsFired+=2;event(enc,'enemy-gun',r.x+r.dir*port.jetX,r.y+port.jetY,r.lane);r.gunTimer=r.phase==='AFTERBURNER'?.36:.52;
 }
 if(r.missileTimer<=0&&r.lockTime<=0){
  r.lockTime=.9;
  r.lockTarget={x:r.x-330,y:r.y+69,lane:r.lane};
  r.missileTimer=r.phase==='STRAFING'?5:3.6;
  event(enc,'warning',r.x-330,r.y+69,r.lane);
 }
 if(r.lockTime>0){
  r.lockTime=Math.max(0,r.lockTime-dt);
  if(!r.lockTime){
   for(const [dx,dy] of [[-25,65],[75,73]]){
    projectile(enc,{x:r.x+dx,y:r.y+dy,lane:r.lane,vx:-335,team:'enemy',kind:'missile',damage:24,life:5});
   }
   r.missilesFired+=2;event(enc,'enemy-missile',r.x+20,r.y+70,r.lane);
  }
 }
 moveProjectiles(enc,dt);
 if(r.hp<=0){enc.phase='victory';enc.projectiles=[];enc.destroyTime=0;blast(enc,r.x,r.y,180,'orange',r.lane,'rattler');}
 if(c.hp<=0){enc.phase='defeat';blast(enc,c.x,c.y,110,'orange',c.lane,'tomahawk');}
}
