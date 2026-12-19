import {bladeAttack,ninja} from './ninja.js';
import {dojoContact,DOJO_REACH} from './dojo-contact.js';
export const MELEE={
 sword:{duration:.76,impact:.34,range:DOJO_REACH.sword,damage:78,enemyDamage:17,cooldown:.94},
 star:{duration:.55,impact:.25,damage:36,enemyDamage:10,cooldown:.88},
 punch:{duration:.48,impact:.25,range:120,damage:42,enemyDamage:11,cooldown:.55},
 kick:{duration:.66,impact:.35,range:160,damage:64,enemyDamage:16,cooldown:.78}};
export function startMelee(actor,kind='punch',{enemy=false}={}){
 if(actor.smokeTime>0||!MELEE[kind]||actor.melee||actor.meleeCooldown>0||actor.hidden||actor.vehicle||actor.mounted||actor.hp<=0||actor.death||actor.rollTime>0||actor.flipTime>0||actor.flight||actor.rush)return false;
 actor.swordDrawn=kind==='sword';
 const move=MELEE[kind];actor.melee={kind,time:0,impact:move.impact,duration:move.duration,enemy,resolved:false};actor.meleeCooldown=enemy?(actor.sprite===21?.95:actor.sprite===22?1.35:1.1):move.cooldown;
 actor.meleeCounts??={punch:0,kick:0,hits:0};actor.meleeCounts[kind]=(actor.meleeCounts[kind]||0)+1;return true;
}
export function tickMelee(actor,dt,targets,{hit=()=>{},swing=()=>{},launch=()=>{},dojo=false}={}){
 actor.starDelay=Math.max(0,(actor.starDelay||0)-dt);
 actor.meleeCooldown=Math.max(0,(actor.meleeCooldown||0)-dt);const a=actor.melee;if(!a)return false;
 if(dojo||bladeAttack(actor)){
  // Commit to one side until the arm or leg has returned to guard.
  a.facing??=actor.dir;
  actor.dir=a.facing;
 }
 a.time+=dt;
 if(!a.resolved&&a.time>=a.impact){
  a.resolved=true;swing(a.kind);
  const spec=MELEE[a.kind];
  const damage=a.enemy?(actor.sprite===22?24:actor.sprite===21?17:spec.enemyDamage):spec.damage;
  if(a.kind==='star'){
   launch(actor,a.enemy,damage);
  }else if(dojo){
   for(const target of targets){
    const contact=dojoContact(actor,target,a.kind);
    if(!contact)continue;
    a.contact=contact;
    const applied=hit(target,damage,target.x,target.y-85,actor.dir);
    if(applied!==false)actor.meleeCounts.hits++;
    break;
   }
  }else for(const target of targets){if(target.smokeTime>0||target.hp<=0||target.reserve||target.hidden||target.death)continue;const dx=(target.x-actor.x)*(actor.dir||1);if(dx>=-28&&dx<=spec.range&&Math.abs(target.ground-actor.ground)<48&&Math.abs(target.y-actor.y)<125){const applied=hit(target,damage,target.x,target.y-85,actor.dir);if(applied!==false)actor.meleeCounts.hits++;}}
 }
 if(a.time>=a.duration)actor.melee=null;return true;
}
// Both sides can close to trade blows or throw from an open lane.
// Limit AI volleys independently from normal attack recovery.
export function dojoAttack(actor,target,enemy=false){
 const gap=(target.x-actor.x)*actor.dir;
 if(gap<=0||actor.air||Math.abs(actor.ground-target.ground)>20)return false;
 if(gap>DOJO_REACH.sword){
  if(gap<265||gap>720||actor.starDelay>0||target.air>80)return false;
  if(!startMelee(actor,'star',{enemy}))return false;
  actor.starDelay=4.5;
  return true;
 }
 const {punch=0,kick=0,sword=0}=actor.meleeCounts||{};
 const kind=['sword','punch','kick'][(punch+kick+sword)%3];
 return startMelee(actor,gap>DOJO_REACH[kind]?'sword':kind,{enemy});
}
// Ninjas in support use their guns between throws and close for a slash.
export function supportBlade(actor,target){
 if(!ninja(actor)||actor.mounted||actor.air||target.glider||target.vehicle||
    Math.abs(actor.ground-target.ground)>25||Math.abs(actor.y-target.y)>55)return false;
 const distance=Math.abs(target.x-actor.x);
 if(distance<=DOJO_REACH.sword)return startMelee(actor,'sword');
 if(distance<=800&&!actor.starDelay&&startMelee(actor,'star')){
  actor.starDelay=3.5;
  return true;
 }
 return false;
}
export function enemyMelee(actor,target,dojo=false){
 if(actor.glider||actor.flight||actor.rush||actor.warning||actor.stun>0||actor.entering||actor.y<actor.ground-12)return false;
 if(dojo)return dojoAttack(actor,target,true);
 if(Math.abs(actor.x-target.x)>145||Math.abs(actor.ground-target.ground)>48)return false;
 const kind=(actor.meleeCounts?.punch||0)>(actor.meleeCounts?.kick||0)?'kick':'punch';
 return startMelee(actor,kind,{enemy:true});
}
