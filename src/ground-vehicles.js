import {advanceRunningGear} from './vehicle-wheels.js';
import {aimProjectile} from './projectiles.js';
import {advanceMotion} from './motion-state.js';
import {hero} from './roster.js';
export const VEHICLES={awe:{name:'A.W.E. STRIKER',art:6,max:240,speed:425,interval:.095,damage:27,muzzle:130,height:184,width:280},ferret:{name:'COBRA FERRET',art:4,max:190,speed:410,interval:.15,damage:18,muzzle:110,height:112,width:225},asp:{name:'COBRA A.S.P.',art:5,max:350,speed:120,interval:.5,damage:55,muzzle:120,height:210,width:245},vamp:{name:'VAMP',art:0,max:260,speed:375,interval:.11,damage:29,muzzle:9,height:190,width:290},mobat:{name:'MOBAT',art:1,max:380,speed:270,interval:.55,damage:120,muzzle:174,height:109,width:340},ram:{name:'RAM',art:2,max:200,speed:450,interval:.065,damage:21,muzzle:28,height:65,width:205}};
export const VEHICLE_SPECIALS={sarge:'ARMOR LOCK',duke:'RALLY OVERDRIVE',scarlett:'GUIDED SALVO',snake:'EMP DASH',roadblock:'CANNON STORM',flint:'BREACHING SALVO',ladyjaye:'ARMOR PIERCER',gungho:'CONCUSSION BURST',beachhead:'STEALTH DRIVE',shipwreck:'DEPTH MINES',stalker:'TARGET SCAN',doc:'FIELD REPAIR',jinx:'MISSILE DEFLECT'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function assignVehicles(state){[state,...state.squad].forEach((a,i)=>{const l=state.loadouts[a.hero];l.vehicleType=(state.stage===9?['vamp','mobat','awe']:['vamp','mobat','ram'])[i];l.vehicleHP=VEHICLES[l.vehicleType].max;});state.convoy={phase:'parked',timer:0,crewAboard:0,missileCooldown:0,boostCooldown:0};}
export function canBoardConvoy(s){return s.convoy?.phase==='parked'&&Math.abs(s.x-450)<220&&Math.abs(s.ground-650)<110&&s.air<5;}
export function boardConvoy(s){if(!canBoardConvoy(s))return false;s.convoy.phase='boarding';s.convoy.timer=0;s.invulnerable=true;return true;}
export function updateConvoyBoarding(s,dt){const c=s.convoy;if(c.phase!=='boarding')return false;c.timer+=dt;const actors=[s,...s.squad].filter(a=>a.hp!==0&&!a.death&&!a.dead);actors.forEach((a,i)=>{const target=450-i*160;a.x+=(target-a.x)*Math.min(1,dt*6);a.ground+=(650-a.ground)*Math.min(1,dt*6);a.y=a.ground;a.vy=0;a.run=.6;a.mounted=c.timer>.55+i*.35;a.vehicle=a.mounted;});c.crewAboard=actors.filter(a=>a.mounted).length;if(c.timer>1.8){c.phase='driving';s.invulnerable=false;actors.forEach(a=>{a.mounted=true;a.vehicle=true;});return true;}return false;}
export function driveConvoy(s,keys,dt,{boost=false}={}){
 const c=s.convoy;c.missileCooldown=Math.max(0,c.missileCooldown-dt);c.boostCooldown=Math.max(0,c.boostCooldown-dt);
 if(boost&&c.boostCooldown<=0){c.boostTime=.7;c.boostCooldown=3;}
 c.boostTime=Math.max(0,(c.boostTime||0)-dt);s.invulnerable=c.boostTime>.35;s.duck=false;s.rollTime=0;s.air=0;
 let dx=Number(keys.has('d')||keys.has('ArrowRight'))-Number(keys.has('a')||keys.has('ArrowLeft')),dy=Number(keys.has('s')||keys.has('ArrowDown'))-Number(keys.has('w')||keys.has('ArrowUp'));const n=Math.hypot(dx,dy)||1;
 const speed=VEHICLES[s.loadouts[s.hero].vehicleType].speed*(c.boostTime>0?1.6:1),ox=s.x,og=s.ground;
 s.x=clamp(s.x+dx/n*speed*dt,160,s.worldWidth-170);s.ground=clamp(s.ground+dy/n*speed*.65*dt,520,735);s.y=s.ground;s.vy=0;advanceMotion(s,Math.hypot(s.x-ox,s.ground-og),dt,s.ground);advanceRunningGear(s,ox,og);
 s.squad.forEach((a,i)=>{if(a.hp===0||a.death||a.dead)return;const ax=a.x,ag=a.ground;a.x+=(s.x-(i+1)*205-a.x)*Math.min(1,dt*5);a.ground=clamp(a.ground+(s.ground+(i===0?-65:35)-a.ground)*Math.min(1,dt*5),520,735);a.y=a.ground;a.vy=0;a.air=0;advanceMotion(a,Math.hypot(a.x-ax,a.ground-ag),dt,a.ground);advanceRunningGear(a,ax,ag);});
}
export function vehicleShot(s,a,missile=false){
 const v=VEHICLES[s.loadouts[a.hero].vehicleType];const bullet={x:a.x+a.dir*v.muzzle,y:a.y-v.height,lane:a.ground,vx:a.dir*(missile?720:1250),life:2.7,enemy:false,damage:missile?220:v.damage,rocket:missile||s.loadouts[a.hero].vehicleType==='mobat',vehicle:true};
 const target=s.focus||s.enemies.filter(e=>e.hp>0&&!e.reserve&&(e.x-a.x)*a.dir>0&&Math.abs(e.x-a.x)<1200&&Math.abs(e.ground-a.ground)<100).sort((x,y)=>Math.abs(x.x-a.x)-Math.abs(y.x-a.x))[0];if(target)aimProjectile(bullet,target,target.glider?55:target.chariot?(target.hover||75)+50:100);return bullet;
}
export function activateVehicleSpecial(s,a,hooks){
 const def=hero(a.hero),l=s.loadouts[a.hero];if(a.hp===0||a.death||!a.mounted||l.specialCooldown>0)return false;l.specialCooldown=def.cooldown;l.specialUses++;a.specialTime=1.2;a.specialName=VEHICLE_SPECIALS[a.hero];hooks.effect(a.x,a.y-70,def.color,30);
 const living=s.enemies.filter(e=>e.hp>0&&!e.reserve),near=living.filter(e=>Math.abs(e.x-a.x)<1000);const hit=(targets,amount)=>targets.forEach(e=>hooks.hit(e,amount,e.x,e.y-85));
 if(a.hero==='sarge'){s.shield=Math.max(s.shield||0,4);s.convoy.boostCooldown=0;}
 if(a.hero==='duke')s.rally=6;
 if(a.hero==='scarlett'){const target=near.slice().sort((x,y)=>Math.abs(x.x-a.x)-Math.abs(y.x-a.x))[0];if(target)s.charges.push({x:target.x,ground:target.ground,life:.4,max:.4,damage:320,radius:210,enemy:false});}
 if(a.hero==='snake'){near.forEach(e=>e.stun=3);s.shield=1.5;s.convoy.boostTime=1.3;}
 if(a.hero==='roadblock'){for(let i=-2;i<=2;i++)hooks.shot(a.x+a.dir*150,a.y-95,a.dir,false,70,a.ground+i*23);near.forEach(e=>e.stun=2);}
 if(a.hero==='flint')for(let i=1;i<=3;i++)s.charges.push({x:a.x+a.dir*220*i,ground:a.ground,life:i*.2,max:i*.2,damage:180,radius:180,enemy:false});
 if(a.hero==='ladyjaye'){hit(near.filter(e=>Math.abs(e.ground-a.ground)<100),250);s.traces.push({ground:a.ground,x:a.x,y:a.y-95,end:a.x+a.dir*1200,color:def.color,life:.5});}
 if(a.hero==='gungho'){hit(near.filter(e=>Math.abs(e.x-a.x)<500),200);near.forEach(e=>e.stun=3);}
 if(a.hero==='beachhead'){s.cloak=4;if(near[0])hit([near[0]],320);}
 if(a.hero==='shipwreck')for(let i=0;i<3;i++)s.charges.push({x:a.x+a.dir*(120+i*170),ground:a.ground,life:.8+i*.3,max:1.4,damage:230,radius:190,enemy:false});
 if(a.hero==='stalker'){s.recon=8;s.convoy.missileCooldown=0;}
 if(a.hero==='doc')for(const loadout of Object.values(s.loadouts))loadout.vehicleHP=Math.min(VEHICLES[loadout.vehicleType].max,loadout.vehicleHP+90);
 if(a.hero==='jinx'){s.shots=s.shots.filter(b=>!b.enemy);s.shield=2.5;hit(near.filter(e=>Math.abs(e.x-a.x)<400),150);}
 return true;
}
