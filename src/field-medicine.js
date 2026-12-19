import {HERO_HP,isAlive,livingCrew} from './squad-life.js';
import {createDrop,canCollectDrop} from './arsenal.js';
export const REVIVE_SECONDS=2,REVIVE_HP=50,HEALTH_PACK_HP=35;
export function markFallen(a){a.rescue={x:a.x,ground:a.ground,progress:0,rescuer:null};return a.rescue;}
export function reviveTarget(s){return s.squad.filter(a=>!isAlive(a)&&a.rescue&&Math.abs(a.rescue.x-s.x)<90&&Math.abs(a.rescue.ground-s.ground)<38).sort((a,b)=>Math.abs(a.rescue.x-s.x)-Math.abs(b.rescue.x-s.x))[0]||null;}
export function reviveOperative(a,s){
 if(isAlive(a)||!a.rescue||!isAlive(s))return false;const {x,ground}=a.rescue;
 Object.assign(a,{hp:REVIVE_HP,dead:false,death:null,hidden:false,rescue:null,x,y:ground,ground,vy:0,air:0,damage:1.5,invulnerable:false,poison:0,poisonClock:0,rollTime:0,rollCooldown:0,rollDelay:-1,jumpDelay:-1,duck:false,aim:null,flipTime:0,melee:null,meleeCooldown:0,run:0,motion:null,landing:0,hitTime:0,muzzleTime:0,braceTime:0,recoilTime:0});
 if(s.mounted&&s.convoy?.phase==='driving'){a.mounted=true;a.vehicle=true;const l=s.loadouts[a.hero];l.vehicleHP=Math.max(100,l.vehicleHP||0);}else{a.mounted=false;a.vehicle=false;}
 // A survivor can also revive the pilot of a wreck after dismounting.
 if(s.convoy?.phase==='parked'&&s.convoy.deployed){
  const l=s.loadouts[a.hero];
  if(l.vehicleHP<=0){
   l.vehicleHP=100;
   s.convoy.spots[l.bay]={x,lane:ground,dir:a.dir||1,wheelTravel:0};
  }
 }
 s.revives=(s.revives||0)+1;return true;
}
const actionKeys=['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','c','j','k','f','v','Shift','l'];
export function updateRevival(s,keys,dt,{mouseFire=false}={}){
 const target=reviveTarget(s),blocked=!isAlive(s)||!keys.has('h')||mouseFire||(s.damage||0)>0||s.rollTime>0||s.melee||Math.abs(s.y-s.ground)>12||actionKeys.some(k=>keys.has(k));
 s.reviving=null;
 for(const a of s.squad)if(a.rescue&&(a!==target||blocked||a.rescue.rescuer!==s.hero)){a.rescue.progress=0;a.rescue.rescuer=null;}
 if(!target||blocked)return null;
 const r=target.rescue;r.rescuer=s.hero;r.progress=Math.min(REVIVE_SECONDS,r.progress+dt);s.reviving=target.hero;s.duck=!s.mounted;
 if(r.progress>=REVIVE_SECONDS&&reviveOperative(target,s)){s.reviving=null;return target;}
 return null;
}
export function createHealthDrop(enemy,serial,options){const d=createDrop({...enemy,x:(enemy.x??100)+78},serial,options);return {...d,id:'health-'+serial,kind:'health',x:d.x,life:65,healing:HEALTH_PACK_HP};}
export const shouldDropHealth=(enemy,serial)=>!!enemy.boss||serial%3===0;
export function healthCollector(s,drop){return livingCrew(s).find(a=>a.hp<HERO_HP&&canCollectDrop(a,drop))||null;}
export function collectHealth(a,drop){if(!isAlive(a)||a.hp>=HERO_HP||drop.life<=0)return 0;const old=a.hp;a.hp=Math.min(HERO_HP,a.hp+(drop.healing||HEALTH_PACK_HP));drop.life=0;return a.hp-old;}
// A new mission makes unresolved rescue beacons reachable near the new entry.
export function relocateRescues(s,x=s.x,ground=s.ground){s.squad.forEach((a,i)=>{if(!isAlive(a)){a.hidden=true;a.rescue={x:Math.max(110,x-(i+1)*90),ground,progress:0,rescuer:null};}});}
