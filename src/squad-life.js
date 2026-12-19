// Operative life belongs to the actor, never to the shared squad HUD.
export const HERO_HP=125;
export const isAlive=a=>!!a&&a.hp!==0&&!a.death&&!a.dead;
export const livingCrew=s=>[s,...s.squad].filter(isAlive);
const fields=['hero','smokeTime','smokeCooldown','smokeUses','specialTime','specialPending','dashFacing','rescue','reviving','moveDir','hp','damage','poison','poisonClock','death','dead','hidden','x','y','ground','vy','dir','air','mounted','vehicle','wheelTravel','rollTime','rollCooldown','duck','melee','swordDrawn','meleeCooldown','meleeCounts','starDelay','aim','hitTime','hitDirection','muzzleTime','firingWeapon','braceTime','recoilTime','run','stride','motion','landing','flipTime','flipDuration','flipDX','flipDY','invulnerable'];
export function exchangeLeader(s,index){
 const mate=s.squad[index-1];if(!mate||!isAlive(mate))return false;
 for(const key of fields){const value=s[key];s[key]=mate[key];mate[key]=value;}
 s.damage=Math.max(.65,s.damage||0);s.invulnerable=false;return true;
}
export function nextSurvivor(s){return s.squad.findIndex(isAlive)+1;}
export function damageOperative(a,amount){a.hp=Math.max(0,(a.hp??HERO_HP)-amount);return a.hp;}
