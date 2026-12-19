export const DOJO=11;
export const ninja=a=>a.hero==='snake'||a.hero==='jinx';
export const bladeAttack=a=>a.melee?.kind==='sword'||a.melee?.kind==='star';
// Stay in guard through the brief recovery between consecutive cuts.
// The pose never locks input or delays a switch back to the rifle.
export const bladeGuard=a=>a.swordDrawn&&a.meleeCooldown>0&&!a.melee&&!a.death&&
 !a.air&&!a.flipTime&&!a.rollTime&&!a.mounted&&!a.duck&&!a.specialTime&&
 !a.muzzleTime&&!a.recoilTime&&!a.reviving&&!(a.run>.1);
export const bladeKit=(stage,a)=>!a.mounted&&(stage===DOJO||ninja(a));
export function combatKey(stage,actor,key){
 if(bladeKit(stage,actor))return key==='f'?'sword':'star';
 return key==='f'?'punch':'kick';
}
export const vanished=a=>a.smokeTime>0;
function puff(s,a){
 s.smokeClouds.push({x:a.x,ground:a.ground,age:0});
}
export function disappear(s,a){
 if(!(ninja(a)||a.power==='shadow')||a.smokeCooldown>0||a.hp<=0||a.hidden||a.mounted||a.death||a.combo||a.specialTime>0||(a.boss&&a.melee)||a.flipTime>0)return false;
 puff(s,a);
 a.smokeTime=a.boss?1.05:2;
 a.smokeCooldown=a.boss?6:8;
 a.smokeUses=(a.smokeUses||0)+1;
 a.melee=null;a.aim=null;
 return true;
}
export function tickSmoke(s,dt){
 for(const cloud of s.smokeClouds)cloud.age+=dt;
 s.smokeClouds=s.smokeClouds.filter(c=>c.age<.85);
 const shadow=s.stage===DOJO?s.enemies[0]:null;
 for(const a of [s,...s.squad,shadow]){
  if(!a)continue;
  a.smokeCooldown=Math.max(0,(a.smokeCooldown||0)-dt);
  if(!vanished(a))continue;
  a.smokeTime=Math.max(0,a.smokeTime-dt);
  if(!vanished(a)){
   if(a===shadow){
    const target=[s,...s.squad].find(m=>m.hp>0&&!vanished(m))||s;
    a.x=target.x+(target.x>720?-185:185);
    a.ground=a.y=target.ground;a.vy=0;a.jumpTimer=1.8;a.stun=.35;
   }
   puff(s,a);
  }
 }
 if(shadow&&shadow.y>=shadow.ground&&!shadow.stun&&!shadow.warning)disappear(s,shadow);
}
