import {recruits} from './recruits.js';
import {DOJO} from './ninja.js';
import {GUARD_GAP} from './dojo-contact.js';
import {startRoll,isRolling} from './movement.js';
import {HERO_HP,isAlive} from './squad-life.js';
import {startMelee,tickMelee} from './close-combat.js';
import {VEHICLES,vehicleShot,convoyTransition} from './ground-vehicles.js';

export const soloMoves=[
 {name:'Rush roll',mounted:'Ram',detail:'Roll through enemies, damaging and stunning each one once.',cooldown:6},
 {name:'Second wind',mounted:'Repair',detail:'Recover 45 HP or 85 armor and gain two seconds of protection.',cooldown:16},
 {name:'Combo',mounted:'Triple salvo',detail:'Step in and chain strikes in the facing direction. The last hit stuns.',cooldown:9}
];

// Each sequence uses the actual punch and kick contact frames. Rates are
// relative to the standard melee animations. The last blow is the finisher.
export const combos={
 ...Object.fromEntries(recruits.map(h=>[h.id,{name:h.combo,pattern:h.pattern,rate:.46*h.pattern.length}])),
 duke:     {name:'One-two kick', pattern:'ppk',rate:1.45},
 scarlett: {name:'Cross step',   pattern:'pkpk',rate:1.9},
 snake:    {name:'Silent rush',  pattern:'kppk',rate:2},
 roadblock:{name:'Heavy hands',  pattern:'ppp',rate:1.24},
 flint:    {name:'Breach combo', pattern:'kpp',rate:1.45},
 ladyjaye: {name:'Double sweep', pattern:'pkk',rate:1.62},
 gungho:   {name:'Deck buster',  pattern:'pkp',rate:1.28},
 beachhead:{name:'Counter rush', pattern:'ppkp',rate:1.84},
 shipwreck:{name:'Port hook',    pattern:'kkp',rate:1.48},
 stalker:  {name:'Ranger rush',  pattern:'kpkp',rate:1.94},
 doc:      {name:'Pulse strike', pattern:'pppk',rate:1.85},
 jinx:     {name:'Lotus kicks',  pattern:'kpkk',rate:2.05},
 sarge:    {name:'Drill combo',  pattern:'pppp',rate:1.54}
};
export function soloName(id,i,mounted=false){
 return mounted?soloMoves[i].mounted:i===2?combos[id].name:soloMoves[i].name;
}

// Take a pair from each four-person wave. Prefer a mix of infantry, vehicles
// and gliders, and rotate the picks on successive all-vehicle patrols.
export function soloEnemies(enemies){
 const troops=enemies.filter(e=>!e.boss&&!e.bodyguard);
 const keep=new Set(),escorts=new Set();
 for(let i=0;i<troops.length;i+=4){
  const wave=troops.slice(i,i+4);
  const foot=wave.filter(e=>!e.glider&&!e.vehicle);
  const regular=foot.find(e=>!e.elite);
  const armor=wave.find(e=>e.vehicle),air=wave.find(e=>e.glider);
  if(foot.length){
   // Introduce infantry first. Avoid pairing a tank and a glider when
   // this wave also contains an infantry opponent.
   const first=regular||foot[0];
   const support=i===0?foot.find(e=>e.elite):i%8===0?armor||air:air||armor;
   keep.add(first);
   if(wave.length>2)keep.add(support||wave.find(e=>e!==first));
  }else{
   const offset=i%8===0?0:Math.max(0,wave.length-2);
   const first=air||wave[offset];
   keep.add(first);
   if(wave.length>2)keep.add(wave.slice(offset).find(e=>e!==first));
  }
 }
 return enemies.filter(e=>{
  if(e.boss)return true;
  if(e.dojoGuard)return e.attackSide===-1;
  if(!e.bodyguard)return keep.has(e);
  if(escorts.has(e.leader)&&e.leader!=='zartan')return false;
  escorts.add(e.leader);
  return true;
 });
}
export function soloReady(s,i){
 return !!soloMoves[i]&&s.solo&&isAlive(s)&&!s.combo&&!s.flipTime&&!convoyTransition(s)&&!s.hidden&&!s.smokeTime&&!s.specialTime&&(!s.melee||i===2)&&!isRolling(s)&&!s.rushTime&&
  !s.soloCooldowns[i]&&(i===1||s.mounted||s.y>=s.ground-.5);
}
export function useSoloMove(s,i,{launch=()=>{}}={}){
 if(!soloReady(s,i))return false;
 s.soloCooldowns[i]=soloMoves[i].cooldown;
 if(i===0){
  s.ramDir=s.dir;s.rushTime=.55;s.rushHits=new Set();
  if(s.mounted)s.convoy.boostTime=.55;
  else startRoll(s,s.dir,0);
  s.shield=Math.max(s.shield,.8);
 }else if(i===1){
  s.recoveryTime=1.2;s.shield=Math.max(s.shield,2);s.poison=0;
  if(s.mounted){
   const l=s.loadouts[s.hero];
   l.vehicleHP=Math.min(VEHICLES[l.vehicleType].max,l.vehicleHP+85);
  }else s.hp=Math.min(HERO_HP,s.hp+45);
 }else if(s.mounted){
  const shot=vehicleShot(s,s,true);
  // Three rounds from the same launcher, separated along the firing lane.
  for(let j=0;j<3;j++)s.shots.push({...shot,x:shot.x-j*36*s.dir,damage:165});
  launch();
 }else{
  s.duck=false;s.melee=null;
  s.combo={...combos[s.hero],step:0,dir:s.dir};
  startBeat(s);
 }
 return true;
}
function startBeat(s){
 const {pattern,step}=s.combo;
 s.meleeCooldown=0;
 startMelee(s,pattern[step]==='p'?'punch':'kick');
 s.shield=Math.max(s.shield,.55);
}
function advanceCombo(s,dt,hit,swing){
 const c=s.combo,final=c.step===c.pattern.length-1;
 // Short, committed forward steps. Avoid sliding through a nearby opponent.
 const dojo=s.stage===DOJO;
 const blocked=s.enemies.some(e=>e.hp>0&&!e.reserve&&!e.smokeTime&&Math.abs(e.ground-s.ground)<48&&
  Math.abs(e.y-s.y)<125&&(e.x-s.x)*c.dir>=-28&&(e.x-s.x)*c.dir<(dojo?GUARD_GAP+5:78));
 if(!blocked&&!s.melee?.resolved){
  s.x=Math.max(100,Math.min(s.worldWidth-100,s.x+c.dir*dt*310));
 }
 tickMelee(s,dt*c.rate,s.enemies,{dojo,swing,hit:(e,damage,x,y,dir)=>{
  e.stun=Math.max(e.stun||0,final?1.65:.62);
  return hit(e,Math.round(damage*(final?2.4:1.25)*1.7/c.rate),x,y,dir);
 }});
 if(s.melee)return;
 if(final)s.combo=null;
 else{c.step++;startBeat(s);}
}
export function tickSolo(s,dt,hit,swing){
 if(!s.solo)return;
 for(let i=0;i<soloMoves.length;i++)s.soloCooldowns[i]=Math.max(0,(s.soloCooldowns[i]||0)-dt);
 if(s.combo)advanceCombo(s,dt,hit,swing);
 s.recoveryTime=Math.max(0,(s.recoveryTime||0)-dt);
 if(!s.rushTime)return;
 for(const e of s.enemies){
  if(e.hp<=0||e.reserve||e.smokeTime||s.rushHits.has(e)||Math.abs(e.x-s.x)>(s.mounted?185:s.stage===DOJO?GUARD_GAP+6:98)||Math.abs(e.ground-s.ground)>62||e.ground-e.y>120)continue;
  s.rushHits.add(e);e.stun=Math.max(e.stun||0,1.4);
  hit(e,s.mounted?240:165,e.x,e.y-65);
 }
 s.rushTime=Math.max(0,s.rushTime-dt);
}
