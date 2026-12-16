import {HERO_HP,isAlive,livingCrew} from './squad-life.js';
import {VEHICLES} from './ground-vehicles.js';

export function comebackReady(s){
 if(s.comebackCooldown>0)return false;
 return [s,...s.squad].some(a=>{
  if(!isAlive(a)||a.hp<=HERO_HP*.4)return true;
  if(!a.mounted)return false;
  const l=s.loadouts[a.hero];
  return l.vehicleHP<=VEHICLES[l.vehicleType].max*.4;
 });
}

// Apply on activation so an incoming hit can't interrupt the rescue.
export function tryComeback(s,ready=comebackReady(s)){
 // Second Wind may have restored HP between input and resolution.
 if(!ready||s.comebackCooldown>0)return false;
 s.comebackCooldown=15;
 s.shield=Math.max(s.shield||0,3);
 s.rally=Math.max(s.rally||0,5);
 s.shots=s.shots.filter(b=>!b.enemy);
 s.charges=s.charges.filter(c=>!c.enemy);
 for(const a of livingCrew(s)){
  a.hp=Math.min(HERO_HP,a.hp+40);
  a.poison=0;
  if(a.mounted){
   const l=s.loadouts[a.hero];
   l.vehicleHP=Math.min(VEHICLES[l.vehicleType].max,l.vehicleHP+80);
  }
 }
 return true;
}
