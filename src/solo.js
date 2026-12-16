import {startRoll,isRolling} from './movement.js';
import {HERO_HP,isAlive} from './squad-life.js';
import {VEHICLES} from './ground-vehicles.js';

export const soloMoves=[
 {name:'Rush roll',mounted:'Ram',detail:'Roll through enemies, damaging and stunning each one once.',cooldown:6},
 {name:'Second wind',mounted:'Repair',detail:'Recover 45 HP or 85 armor and gain two seconds of protection.',cooldown:16}
];

// Keep the named encounters, with fewer simultaneous attackers.
export function soloEnemies(enemies){
 let troops=0;
 const escorts=new Set();
 return enemies.filter(e=>{
  if(e.boss)return true;
  if(e.dojoGuard)return e.attackSide===-1;
  if(e.bodyguard){
   if(escorts.has(e.leader))return false;
   escorts.add(e.leader);
   return true;
  }
  return e.vehicle||e.glider||++troops%3!==0;
 });
}
export function soloReady(s,i){
 return s.solo&&isAlive(s)&&!s.hidden&&!s.smokeTime&&!s.specialTime&&!s.melee&&!isRolling(s)&&!s.rushTime&&
  !s.soloCooldowns[i]&&(i===1||s.mounted||s.y>=s.ground-.5);
}
export function useSoloMove(s,i){
 if(!soloReady(s,i))return false;
 s.soloCooldowns[i]=soloMoves[i].cooldown;
 if(i===0){
  s.ramDir=s.dir;s.rushTime=.55;s.rushHits=new Set();
  if(s.mounted)s.convoy.boostTime=.55;
  else startRoll(s,s.dir,0);
  s.shield=Math.max(s.shield,.8);
 }else{
  s.recoveryTime=1.2;s.shield=Math.max(s.shield,2);s.poison=0;
  if(s.mounted){
   const l=s.loadouts[s.hero];
   l.vehicleHP=Math.min(VEHICLES[l.vehicleType].max,l.vehicleHP+85);
  }else s.hp=Math.min(HERO_HP,s.hp+45);
 }
 return true;
}
export function tickSolo(s,dt,hit){
 if(!s.solo)return;
 for(let i=0;i<2;i++)s.soloCooldowns[i]=Math.max(0,s.soloCooldowns[i]-dt);
 s.recoveryTime=Math.max(0,s.recoveryTime-dt);
 if(!s.rushTime)return;
 for(const e of s.enemies){
  if(e.hp<=0||e.reserve||e.smokeTime||s.rushHits.has(e)||Math.abs(e.x-s.x)>(s.mounted?185:98)||Math.abs(e.ground-s.ground)>62||e.ground-e.y>120)continue;
  s.rushHits.add(e);e.stun=Math.max(e.stun||0,1.4);
  hit(e,s.mounted?240:165,e.x,e.y-65);
 }
 s.rushTime=Math.max(0,s.rushTime-dt);
}
