import {dojoContact,DOJO_REACH} from './dojo-contact.js';
export const MELEE={punch:{duration:.48,impact:.25,range:120,damage:42,cooldown:.55},kick:{duration:.66,impact:.35,range:160,damage:64,cooldown:.78}};
export function startMelee(actor,kind='punch',{enemy=false}={}){
 if(actor.smokeTime>0||!MELEE[kind]||actor.melee||actor.meleeCooldown>0||actor.hidden||actor.vehicle||actor.mounted||actor.hp<=0||actor.death||actor.rollTime>0||actor.flipTime>0||actor.flight||actor.rush)return false;
 const move=MELEE[kind];actor.melee={kind,time:0,impact:move.impact,duration:move.duration,enemy,resolved:false};actor.meleeCooldown=enemy?(actor.sprite===21?.95:actor.sprite===22?1.35:1.1):move.cooldown;
 actor.meleeCounts??={punch:0,kick:0,hits:0};actor.meleeCounts[kind]++;return true;
}
export function tickMelee(actor,dt,targets,{hit=()=>{},swing=()=>{},dojo=false}={}){
 actor.meleeCooldown=Math.max(0,(actor.meleeCooldown||0)-dt);const a=actor.melee;if(!a)return false;
 if(dojo){
  // Commit to one side until the arm or leg has returned to guard.
  a.facing??=actor.dir;
  actor.dir=a.facing;
 }
 a.time+=dt;
 if(!a.resolved&&a.time>=a.impact){a.resolved=true;swing(a.kind);const spec=MELEE[a.kind],damage=a.enemy?(actor.sprite===22?24:actor.sprite===21?17:a.kind==='kick'?16:11):spec.damage;
  if(dojo){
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
export function enemyMelee(actor,target,dojo=false){
 if(actor.glider||actor.flight||actor.rush||actor.warning||actor.stun>0||actor.entering||actor.y<actor.ground-12)return false;
 if(Math.abs(actor.x-target.x)>145||Math.abs(actor.ground-target.ground)>48)return false;
 const kind=(actor.meleeCounts?.punch||0)>(actor.meleeCounts?.kick||0)?'kick':'punch';
 if(dojo&&(Math.abs(actor.x-target.x)>DOJO_REACH[kind]||Math.abs(actor.ground-target.ground)>20))return false;
 return startMelee(actor,kind,{enemy:true});
}
