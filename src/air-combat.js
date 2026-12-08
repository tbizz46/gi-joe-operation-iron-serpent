import {aimProjectile} from './projectiles.js';
export const AIRFIELD_X=3000,RATTLER_WORLD_X=3520,CRAFT_MAX_HP=220,RATTLER_MAX_HP=4800;
export const FLIGHT_BOUNDS={left:210,right:790,top:210,bottom:625};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function createEncounter({airborne=false}={}){
 return {phase:airborne?'flight':'foot',time:0,boardTime:0,crewAboard:airborne?3:0,launchTime:0,destroyTime:0,projectiles:[],effects:[],events:[],serial:0,
  craft:{x:350,y:450,vx:0,vy:0,hp:CRAFT_MAX_HP,max:CRAFT_MAX_HP,gunCooldown:0,missileCooldown:0,flareCooldown:0,protection:airborne?1.4:0,damage:0,shotsFired:0,missilesFired:0,flaresUsed:0},
  rattler:{x:1160,y:365,hitTime:0,hp:RATTLER_MAX_HP,max:RATTLER_MAX_HP,gunTimer:2.3,missileTimer:4.5,lockTime:0,phase:'STRAFING',shotsFired:0,missilesFired:0},groundGun:1.4,groundMissile:3.5};
}
export function canBoard(enc,player){return enc.phase==='foot'&&Math.abs(player.x-AIRFIELD_X)<180&&Math.abs(player.ground-650)<100&&Math.abs(player.y-player.ground)<3;}
export function beginBoarding(enc,player,squad,camera=0){
 if(!canBoard(enc,player))return false;
 enc.phase='boarding';enc.boardTime=0;enc.boardStart=[player,...squad].map(e=>({x:e.x,ground:e.ground}));enc.launchX=clamp(AIRFIELD_X-camera,300,800);enc.projectiles=[];enc.events.push({type:'board',x:enc.launchX,y:600});return true;
}
export function updateBoarding(enc,player,squad,dt){
 if(enc.phase==='boarding'){
  enc.boardTime+=dt;enc.crewAboard=0;
  [player,...squad].forEach((e,i)=>{const t=clamp((enc.boardTime-i*.22)/.78,0,1),start=enc.boardStart[i];e.x=start.x+(AIRFIELD_X-45-start.x)*t;e.ground=start.ground+(650-start.ground)*t;e.y=e.ground;e.vy=0;e.air=0;e.duck=false;e.rollTime=0;e.run=t>0&&t<1?1:0;e.hidden=t>=1;if(e.hidden)enc.crewAboard++;});
  if(enc.crewAboard===3){enc.phase='launching';enc.launchTime=0;enc.craft.x=enc.launchX;enc.craft.y=590;enc.events.push({type:'board',x:enc.craft.x,y:enc.craft.y});}
 }else if(enc.phase==='launching'){
  enc.launchTime+=dt;const t=clamp(enc.launchTime/1.2,0,1),ease=t*t*(3-2*t);enc.craft.x=enc.launchX+(350-enc.launchX)*ease;enc.craft.y=590-140*ease;
  if(t>=1){enc.phase='flight';enc.craft.protection=1.4;enc.rattler.gunTimer=1.6;enc.rattler.missileTimer=3;enc.events.push({type:'takeoff',x:enc.craft.x,y:enc.craft.y});}
 }
}
function projectile(enc,{x,y,vx,vy,team,kind='bullet',damage=5,life=4,homing=0,lane=650,vlane=0}){const p={id:++enc.serial,x,y,vx,vy,team,kind,damage,life,homing,lane,vlane,age:0};enc.projectiles.push(p);return p;}
function aimed(enc,x,y,target,speed,team,kind,damage,spread=0){const angle=Math.atan2(target.y-y,target.x-x)+spread;return projectile(enc,{x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,team,kind,damage,life:kind==='missile'?7:3.5,homing:kind==='missile'?(team==='enemy'?2.7:6):0});}
function event(enc,type,x,y,ground=null){enc.events.push({type,x,y,ground});}
function blast(enc,x,y,size=50,color='orange',ground=null){enc.effects.push({x,y,size,color,ground,life:.55,max:.55});event(enc,size>=40?'explosion':'impact',x,y,ground);}
function steer(p,target,dt,turn){
 const angle=Math.atan2(p.vy,p.vx),desired=Math.atan2(target.y-p.y,target.x-p.x);
 let delta=(desired-angle+Math.PI*3)%(Math.PI*2)-Math.PI;delta=clamp(delta,-turn*dt,turn*dt);
 const speed=Math.hypot(p.vx,p.vy),next=angle+delta;p.vx=Math.cos(next)*speed;p.vy=Math.sin(next)*speed;
}
function moveProjectiles(enc,dt,target,ground=false){
 for(const p of enc.projectiles){
  p.life-=dt;p.age+=dt;if(p.life<=0)continue;
  if(p.kind==='missile'&&p.homing>0){steer(p,p.team==='enemy'?target:{x:enc.rattler.x-35,y:enc.rattler.y},dt,p.team==='enemy'?.65:3.8);p.homing-=dt;}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(ground){p.lane+=(p.vlane||0)*dt;if(p.lane<495||p.lane>750){p.life=0;continue;}}
  if(!ground&&p.team==='friendly'&&enc.rattler.hp>0&&Math.abs(p.x-enc.rattler.x)<190&&Math.abs(p.y-enc.rattler.y)<62){
   const critical=Math.hypot(p.x-(enc.rattler.x-120),p.y-(enc.rattler.y+10))<42;
   enc.rattler.hp=Math.max(0,enc.rattler.hp-p.damage*(critical?1.5:1));enc.rattler.hitTime=.1;event(enc,'rattler-hit',p.x,p.y);p.life=0;
   if(p.kind==='missile')blast(enc,p.x,p.y,65);else enc.effects.push({x:p.x,y:p.y,size:9,color:'lime',life:.12,max:.12});
  }
  if(!ground&&p.team==='enemy'&&enc.rattler.hp>0&&enc.craft.protection<=0&&enc.craft.damage<=0&&Math.abs(p.x-enc.craft.x)<130&&Math.abs(p.y-enc.craft.y)<46){
   enc.craft.hp=Math.max(0,enc.craft.hp-p.damage);enc.craft.damage=.16;event(enc,'craft-hit',p.x,p.y);p.life=0;blast(enc,p.x,p.y,p.kind==='missile'?45:14,'red');
  }
 }
 enc.projectiles=enc.projectiles.filter(p=>p.life>0&&p.y>-180&&p.y<1050&&p.x> -300&&(ground||p.x<1650));
 for(const effect of enc.effects)effect.life-=dt;enc.effects=enc.effects.filter(e=>e.life>0);
}
export function updateGroundSiege(enc,player,dt){
 enc.time+=dt;
 if(player.x>2380){
  const target={x:player.x,y:player.y-80};enc.groundGun-=dt;enc.groundMissile-=dt;
  if(enc.groundGun<=0){aimProjectile(aimed(enc,RATTLER_WORLD_X-218,350,target,380,'enemy','bullet',7),player,80);enc.rattler.shotsFired++;enc.groundGun=.65;event(enc,'enemy-gun',RATTLER_WORLD_X-218,350);}
  if(enc.groundMissile<=0){aimProjectile(aimed(enc,RATTLER_WORLD_X+20,372,target,220,'enemy','missile',18),player,80);enc.rattler.missilesFired++;enc.groundMissile=3.7;event(enc,'warning',player.x,player.y-150);}
 }
 moveProjectiles(enc,dt,{x:player.x,y:player.y-75},true);
 let damage=0;
 if(!player.invulnerable&&player.damage<=0){
  const height=player.duck?78:player.rollTime>0?62:135;
  for(const p of enc.projectiles)if(p.team==='enemy'&&Math.abs(p.lane-player.ground)<30&&Math.abs(p.x-player.x)<28&&p.y>player.y-height&&p.y<player.y-5){damage=p.damage;p.life=0;blast(enc,p.x,p.y,30,'orange',p.lane);break;}
 }
 return damage;
}
export function updateAirBattle(enc,keys,dt,{fire=false,missile=false,flares=false}={}){
 enc.time+=dt;const c=enc.craft,r=enc.rattler;
 if(enc.phase==='victory'){
  enc.destroyTime+=dt;if(Math.floor(enc.destroyTime*10)!==Math.floor((enc.destroyTime-dt)*10))blast(enc,r.x+Math.sin(enc.destroyTime*19)*140,r.y+Math.sin(enc.destroyTime*11)*65,65);
  for(const e of enc.effects)e.life-=dt;enc.effects=enc.effects.filter(e=>e.life>0);return;
 }
 if(enc.phase!=='flight')return;
 r.x=1140+Math.sin(enc.time*.65)*105;r.y=350+Math.sin(enc.time*.9)*112;r.hitTime=Math.max(0,r.hitTime-dt);
 c.gunCooldown=Math.max(0,c.gunCooldown-dt);c.missileCooldown=Math.max(0,c.missileCooldown-dt);c.flareCooldown=Math.max(0,c.flareCooldown-dt);c.protection=Math.max(0,c.protection-dt);c.damage=Math.max(0,c.damage-dt);
 let dx=Number(keys.has('d')||keys.has('ArrowRight'))-Number(keys.has('a')||keys.has('ArrowLeft')),dy=Number(keys.has('s')||keys.has('ArrowDown'))-Number(keys.has('w')||keys.has('ArrowUp'));
 const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;
 c.vx+=(dx*370-c.vx)*Math.min(1,dt*7);c.vy+=(dy*285-c.vy)*Math.min(1,dt*7);
 c.x=clamp(c.x+c.vx*dt,FLIGHT_BOUNDS.left,FLIGHT_BOUNDS.right);c.y=clamp(c.y+c.vy*dt,FLIGHT_BOUNDS.top,FLIGHT_BOUNDS.bottom);
 if(fire&&c.gunCooldown<=0){for(const offset of[-7,7])aimed(enc,c.x+205,c.y+90+offset,{x:r.x-30,y:r.y},1100,'friendly','bullet',11);c.shotsFired+=2;c.gunCooldown=.1;event(enc,'gun',c.x+205,c.y+90);}
 if(missile&&c.missileCooldown<=0){aimed(enc,c.x-110,c.y+30,{x:r.x-30,y:r.y},520,'friendly','missile',260);c.missilesFired++;c.missileCooldown=1.1;event(enc,'missile',c.x-110,c.y+30);}
 if(flares&&c.flareCooldown<=0){
  c.flareCooldown=3;c.protection=Math.max(c.protection,.45);c.flaresUsed++;
  for(const p of enc.projectiles)if(p.team==='enemy'&&p.kind==='missile'){p.homing=0;if(distance(p,c)<520){p.life=0;blast(enc,p.x,p.y,20);}}
  for(let i=0;i<8;i++)enc.effects.push({x:c.x-110-i*15,y:c.y+Math.sin(i*2)*45,size:18,color:'lime',life:.8,max:.8});r.lockTime=0;event(enc,'flare',c.x,c.y);
 }
 r.phase=r.hp/r.max>.65?'STRAFING':r.hp/r.max>.3?'MISSILE SWARM':'AFTERBURNER';
 r.gunTimer-=dt;r.missileTimer-=dt;
 if(r.gunTimer<=0){
  for(const spread of[-.025,.025])aimed(enc,r.x-218,r.y+53,{x:c.x,y:c.y},r.phase==='AFTERBURNER'?490:420,'enemy','bullet',5,spread);
  r.shotsFired+=2;event(enc,'enemy-gun',r.x-218,r.y+53);r.gunTimer=r.phase==='AFTERBURNER'?.23:.34;
 }
 if(r.missileTimer<=0&&r.lockTime<=0){r.lockTime=.9;r.lockTarget={x:c.x,y:c.y};r.missileTimer=r.phase==='STRAFING'?4:2.9;event(enc,'warning',c.x,c.y);}
 if(r.lockTime>0){r.lockTime-=dt;if(r.lockTime<=0){for(const [offset,launchY]of[[-25,r.y+65],[75,r.y+73]])aimed(enc,r.x+offset,launchY,{x:c.x,y:c.y},245,'enemy','missile',24);r.missilesFired+=2;event(enc,'enemy-missile',r.x+20,r.y+70);}}
 moveProjectiles(enc,dt,{x:c.x,y:c.y});
 if(r.hp<=0){enc.phase='victory';enc.projectiles=[];enc.destroyTime=0;blast(enc,r.x,r.y,180);}
 if(c.hp<=0){enc.phase='defeat';blast(enc,c.x,c.y,110);}
}
