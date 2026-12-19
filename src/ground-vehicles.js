import {mounts,clamp01,smooth} from './mount-motion.js';
import {livingCrew} from './squad-life.js';
import {widths,motorPool} from './vehicle-scale.js';
import {advanceRunningGear} from './vehicle-wheels.js';

import {advanceMotion} from './motion-state.js';
import {hero} from './roster.js';
// Offsets measured from each sprite's wheel contact centre.
export const VEHICLES={
 awe:{name:'A.W.E. STRIKER',art:6,max:240,speed:425,interval:.095,damage:27,muzzle:163,height:230,width:widths.awe},
 ferret:{name:'COBRA FERRET',art:4,max:190,speed:410,interval:.15,damage:18,muzzle:117,height:119,width:widths.ferret},
 asp:{name:'COBRA A.S.P.',art:5,max:350,speed:120,interval:.5,damage:55,muzzle:137,height:240,width:widths.asp},
 vamp:{launcher:{muzzle:175,height:104},name:'VAMP',art:0,max:260,speed:375,interval:.11,damage:29,muzzle:11,height:240,width:widths.vamp},
 mobat:{name:'MOBAT',art:1,max:380,speed:270,interval:.55,damage:120,muzzle:235,height:149,width:widths.mobat},
 ram:{name:'RAM',art:2,max:200,speed:450,interval:.065,damage:21,muzzle:30,height:70,width:widths.ram},
 stinger:{name:'COBRA STINGER',art:3,muzzle:-7,height:231,width:widths.stinger},
 hiss:{name:'H.I.S.S.',muzzle:158,height:172,width:widths.hiss}
};
export const VEHICLE_SPECIALS={sarge:'ARMOR LOCK',duke:'RALLY OVERDRIVE',scarlett:'BURST SALVO',snake:'EMP DASH',roadblock:'CANNON STORM',flint:'BREACHING SALVO',ladyjaye:'ARMOR PIERCER',gungho:'CONCUSSION BURST',beachhead:'STEALTH DRIVE',shipwreck:'DEPTH MINES',stalker:'TARGET SCAN',doc:'FIELD REPAIR',jinx:'MISSILE DEFLECT'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function assignVehicles(state){[state,...state.squad].forEach((a,i)=>{const l=state.loadouts[a.hero];l.vehicleType=(state.stage===9?['vamp','mobat','awe']:['vamp','mobat','ram'])[i];l.vehicleHP=VEHICLES[l.vehicleType].max;l.bay=i;});state.convoy={phase:'parked',timer:0,crewAboard:0,missileCooldown:0,boostCooldown:0};}
export function canBoardConvoy(s){return s.convoy?.phase==='parked'&&Math.abs(s.x-motorPool[0].x)<265&&Math.abs(s.ground-650)<110&&s.air<5;}
export function boardConvoy(s){
 if(!canBoardConvoy(s))return false;
 const c=s.convoy;
 c.phase='boarding';c.timer=0;c.entries={};c.duration=0;
 c.startCamera=s.camera||0;s.invulnerable=true;
 for(const a of livingCrew(s)){
  const {vehicleType,bay}=s.loadouts[a.hero],spot=motorPool[bay],plan=mounts[vehicleType];
  const entryX=spot.x+plan.keys[0][1]+6;
  const distance=Math.hypot(entryX-a.x,spot.lane-a.ground);
  const approach=Math.max(plan.approach,Math.min(1.65,distance/395));
  c.entries[a.hero]={x:a.x,lane:a.ground,entryX,approach,progress:0};
  c.duration=Math.max(c.duration,approach+plan.duration+.14);
  a.aim=null;a.melee=null;a.duck=false;a.specialTime=0;a.specialPending=false;
  a.rollTime=0;a.flipTime=0;a.smokeTime=0;a.muzzleTime=0;a.vy=0;
 }
 return true;
}
export function updateConvoyBoarding(s,dt){
 const c=s.convoy;if(c.phase!=='boarding')return false;
 c.timer=Math.min(c.duration,c.timer+dt);
 s.camera=c.startCamera*(1-smooth(c.timer/.36));
 c.crewAboard=0;
 for(const a of livingCrew(s)){
  const {vehicleType,bay}=s.loadouts[a.hero],spot=motorPool[bay];
  const entry=c.entries[a.hero],plan=mounts[vehicleType];
  entry.progress=clamp01((c.timer-entry.approach)/plan.duration);
  const ox=a.x,og=a.ground;
  if(entry.progress===0){
   const t=smooth(c.timer/entry.approach);
   a.x=entry.x+(entry.entryX-entry.x)*t;
   a.ground=entry.lane+(spot.lane-entry.lane)*t;
   a.y=a.ground;a.dir=t<.98&&entry.x>entry.entryX?-1:1;
   advanceMotion(a,Math.hypot(a.x-ox,a.ground-og),dt,a.ground,a.x-ox);
  }else{
   // The mounting rig uses pixels relative to this vehicle's wheel line.
   a.x=spot.x;a.y=a.ground=spot.lane;a.dir=1;a.run=0;a.air=0;
   a.mounted=a.vehicle=entry.progress===1;
   if(a.mounted)c.crewAboard++;
  }
 }
 if(c.timer<c.duration)return false;
 c.phase='driving';s.invulnerable=false;delete c.entries;
 return true;
}
export function driveConvoy(s,keys,dt,{boost=false}={}){
 const c=s.convoy;c.missileCooldown=Math.max(0,c.missileCooldown-dt);c.boostCooldown=Math.max(0,c.boostCooldown-dt);
 if(boost&&c.boostCooldown<=0){c.boostTime=.7;c.boostCooldown=3;}
 c.boostTime=Math.max(0,(c.boostTime||0)-dt);s.invulnerable=c.boostTime>.35;s.duck=false;s.rollTime=0;s.air=0;
 let dx=Number(keys.has('d')||keys.has('ArrowRight'))-Number(keys.has('a')||keys.has('ArrowLeft')),dy=Number(keys.has('s')||keys.has('ArrowDown'))-Number(keys.has('w')||keys.has('ArrowUp'));const n=Math.hypot(dx,dy)||1;
 if(s.rushTime>0){dx=s.ramDir;dy=0;}
 const speed=VEHICLES[s.loadouts[s.hero].vehicleType].speed*(c.boostTime>0?1.6:1),ox=s.x,og=s.ground;
 s.x=clamp(s.x+dx/n*speed*dt,160,s.worldWidth-170);s.ground=clamp(s.ground+dy/n*speed*.65*dt,520,735);s.y=s.ground;s.vy=0;advanceMotion(s,Math.hypot(s.x-ox,s.ground-og),dt,s.ground);advanceRunningGear(s,ox,og);
 s.squad.forEach((a,i)=>{if(a.hp===0||a.death||a.dead)return;const ax=a.x,ag=a.ground;a.x+=(s.x-(i+1)*295-a.x)*Math.min(1,dt*5);a.ground=clamp(a.ground+(s.ground+(i===0?-109:78)-a.ground)*Math.min(1,dt*5),520,735);a.y=a.ground;a.vy=0;a.air=0;advanceMotion(a,Math.hypot(a.x-ax,a.ground-ag),dt,a.ground);advanceRunningGear(a,ax,ag);});
}
export function vehicleShot(s,a,missile=false){
 const v=VEHICLES[s.loadouts[a.hero].vehicleType],port=missile&&v.launcher||v;const bullet={x:a.x+a.dir*port.muzzle,y:a.y-port.height,lane:a.ground,vy:0,vlane:0,vx:a.dir*(missile?720:1250),life:2.7,enemy:false,damage:missile?220:v.damage,rocket:missile||s.loadouts[a.hero].vehicleType==='mobat',vehicle:true};
 return bullet;
}
export function activateVehicleSpecial(s,a,hooks){
 const def=hero(a.hero),l=s.loadouts[a.hero];if(a.hp===0||a.death||!a.mounted||l.specialCooldown>0)return false;l.specialCooldown=def.cooldown;l.specialUses++;a.specialTime=1.2;a.specialPending=false;hooks.effect(a.x,a.y-70,def.color,30);
 const living=s.enemies.filter(e=>e.hp>0&&!e.reserve),near=living.filter(e=>Math.abs(e.x-a.x)<1000);const hit=(targets,amount)=>targets.forEach(e=>hooks.hit(e,amount,e.x,e.y-85));
 if(a.hero==='sarge'){s.shield=Math.max(s.shield||0,4);s.convoy.boostCooldown=0;}
 if(a.hero==='duke')s.rally=8;
 if(a.hero==='scarlett'){const target=near.slice().sort((x,y)=>Math.abs(x.x-a.x)-Math.abs(y.x-a.x))[0];if(target)s.charges.push({x:target.x,ground:target.ground,life:.4,max:.4,damage:420,radius:210,enemy:false});}
 if(a.hero==='snake'){near.forEach(e=>e.stun=3);s.shield=Math.max(s.shield||0,2);s.convoy.boostTime=1.3;}
 if(a.hero==='roadblock'){for(let i=-2;i<=2;i++)hooks.shot(a.x+a.dir*150,a.y-95+i*23,a.dir,false,70,a.ground+i*23);hit(near,140);near.forEach(e=>e.stun=3);}
 if(a.hero==='flint')for(let i=1;i<=3;i++)s.charges.push({x:a.x+a.dir*220*i,ground:a.ground,life:i*.2,max:i*.2,damage:240,radius:240,enemy:false});
 if(a.hero==='ladyjaye')hit(near,340);
 if(a.hero==='gungho'){hit(near.filter(e=>Math.abs(e.x-a.x)<600),300);near.forEach(e=>e.stun=3);}
 if(a.hero==='beachhead'){s.cloak=5;if(near[0])hit([near[0]],460);}
 if(a.hero==='shipwreck')for(let i=0;i<3;i++)s.charges.push({x:a.x+a.dir*(120+i*170),ground:a.ground,life:.8+i*.3,max:1.4,damage:290,radius:260,enemy:false});
 if(a.hero==='stalker'){s.recon=8;s.convoy.missileCooldown=0;}
 if(a.hero==='doc')for(const loadout of Object.values(s.loadouts))loadout.vehicleHP=Math.min(VEHICLES[loadout.vehicleType].max,loadout.vehicleHP+150);
 if(a.hero==='jinx'){s.shots=s.shots.filter(b=>!b.enemy);s.shield=Math.max(s.shield||0,3);hit(near.filter(e=>Math.abs(e.x-a.x)<550),260);}
 return true;
}
