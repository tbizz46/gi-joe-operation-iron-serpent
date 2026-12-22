import test from 'node:test';
import assert from 'node:assert/strict';
import {ROSTER} from '../src/roster.js';
import {stancePoint} from '../src/fighting-stance.js';
import {bulletHits} from '../src/combat-math.js';
import {advanceProjectile} from '../src/projectiles.js';
import {combos,soloEnemies,useSoloMove,tickSolo} from '../src/solo.js';
import {createEnemies,MISSIONS} from '../src/campaign.js';
import {prepareEncounters,updateEncounters} from '../src/encounters.js';
import {activateSpecial,advanceSpecial,contact} from '../src/specials.js';
import {newLoadout} from '../src/arsenal.js';
import {comebackReady,tryComeback} from '../src/comeback.js';
import {beginOperation,capture} from '../src/operations.js';
import {createEncounter,updateAirBattle,useFlightMove} from '../src/air-combat.js';
import {projectPoint} from '../src/depth.js';

const player=()=>({hero:'jinx',solo:true,hp:60,shield:0,x:600,y:650,ground:650,dir:1,squad:[],soloCooldowns:[0,0,0],enemies:[]});
test('solo preserves every boss, reduces health and sends up to two regular attackers at once',()=>{
 for(const id of Object.keys(MISSIONS)){
  const stage=Number(id),all=createEnemies(stage),enemies=soloEnemies(all);
  const bosses=list=>list.filter(e=>e.boss).map(e=>e.name);
  assert.deepEqual(bosses(enemies),bosses(all));
  const s={...player(),stage,enemies,worldWidth:MISSIONS[id].width,camera:0,smokeClouds:[]};
  s.encounters=prepareEncounters(enemies,stage,s.worldWidth,2);
  const hp=enemies[0].hp;
  beginOperation(s,'veteran');
  assert(enemies[0].hp<hp);
  updateEncounters(s,.1);
  assert(s.encounters.active.length<=2);
 }
});
test('rush hits each foe once, skips reserves and has its own cooldown',()=>{
 const s=player(),enemy={x:650,y:650,ground:650,hp:200};
 s.enemies=[enemy,{...enemy,reserve:true}];
 assert(useSoloMove(s,0));
 const hit=(e,d)=>e.hp-=d;
 tickSolo(s,.1,hit);tickSolo(s,.5,hit);
 assert.equal(enemy.hp,35);assert.equal(s.enemies[1].hp,200);
 s.rollTime=0;
 assert(!useSoloMove(s,0));assert(useSoloMove(s,1));
 assert.equal(s.hp,105);assert.equal(s.shield,2);assert(!useSoloMove(s,1));
});
test('solo driving uses armor repair and ramming',()=>{
 const s={...player(),mounted:true,convoy:{},loadouts:{jinx:{vehicleType:'vamp',vehicleHP:200}}};
 assert(useSoloMove(s,1));assert.equal(s.loadouts.jinx.vehicleHP,260);
 assert(useSoloMove(s,0));assert(s.convoy.boostTime>0);
});
test('both aircraft keep constant shot velocity and straight screen paths through lane changes',()=>{
 const e=createEncounter({airborne:true});
 e.rattler.gunTimer=0;e.rattler.lockTime=.001;
 e.rattler.lockTarget={x:350,y:300,lane:550};
 updateAirBattle(e,new Set(),1/120,{fire:true,missile:true});
 const shots=e.projectiles.map(p=>({p,velocity:[p.vx,p.vy,p.vlane],start:projectPoint(p.x,p.y,p.lane)}));
 for(const team of ['friendly','enemy'])for(const kind of ['bullet','missile'])assert(shots.some(({p})=>p.team===team&&p.kind===kind));
 for(let i=1;i<=45;i++){
  updateAirBattle(e,new Set(['w','d']),1/120);
  for(const {p,velocity,start} of shots){
   assert.deepEqual([p.vx,p.vy,p.vlane],velocity);
   assert.equal(p.homing,0);
   if(p.team==='friendly')assert.equal(Math.abs(p.vy)+Math.abs(p.vlane),0);
   assert(Math.abs(projectPoint(p.x,p.y,p.lane).y-start.y-(p.vy+.4*p.vlane)*i/120)<1e-6);
  }
 }
});

test('solo starts with infantry, limits patrol count and keeps bosses out of regular waves',()=>{
 for(const key of Object.keys(MISSIONS)){
  const stage=Number(key),all=createEnemies(stage),enemies=soloEnemies(all);
  const s={...player(),stage,enemies,worldWidth:MISSIONS[key].width,camera:0,smokeClouds:[]};
  const d=s.encounters=prepareEncounters(enemies,stage,s.worldWidth,2);
  assert.equal(d.total,Math.ceil(all.filter(e=>!e.bodyguard&&!e.boss).length/4));
  if(!d.total)continue;
  if(stage===1){
   assert.equal(d.total,6);
   assert(d.queue.slice(0,2).every(e=>!e.vehicle&&!e.glider));
   assert(d.queue.some(e=>e.elite)&&d.queue.some(e=>e.glider)&&d.queue.some(e=>e.vehicle));
  }
  if(stage===4)assert.deepEqual(enemies.filter(e=>e.leader==='zartan').map(e=>e.name),['BUZZER','RIPPER','TORCH']);
  for(let n=1;n<=d.total;n++){
   s.x=d.nextX||600;s.camera=Math.min(Math.max(s.x-680,0),s.worldWidth-1440);
   assert.equal(updateEncounters(s,.05),'ambush');
   assert.equal(d.wave,n);
   assert(d.active.length<=2);
   assert(enemies.filter(e=>e.hp>0&&!e.reserve).every(e=>d.active.includes(e)));
   d.active.forEach(e=>e.hp=0);
   updateEncounters(s,.05);
  }
  assert(enemies.filter(e=>e.boss).every(e=>!e.reserve));
  assert(enemies.filter(e=>e.bodyguard&&!e.reserve).length<=1);
  s.camera=s.worldWidth-1440;s.x=s.worldWidth-400;
  for(let j=0;j<4;j++){
   updateEncounters(s,.05);
   for(const e of enemies)if(!e.reserve)e.hp=0;
  }
  assert.equal(enemies.filter(e=>e.hp>0).length,0);
 }
});

test('all 28 solo combos strike on the animation beats, stun and respect lane, facing and cooldown',()=>{
 assert.equal(new Set(Object.values(combos).map(a=>a.pattern)).size,ROSTER.length);
 for(const {id} of ROSTER)for(const dir of [-1,1]){
  const s={...player(),hero:id,worldWidth:2000,dir};
  const foe={hp:4000,ground:650,y:650,x:s.x+95*dir};
  s.enemies=[foe,{...foe,x:s.x-90*dir},{...foe,ground:545,y:545},{...foe,reserve:true},{...foe,smokeTime:1}];
  assert(useSoloMove(s,2));
  assert.equal(s.melee.time,0);
  assert(!useSoloMove(s,2));
  assert(!useSoloMove(s,0));
  assert.equal(foe.hp,4000);
  const beats=[];
  const hit=(e,damage)=>{assert(s.melee.time>=s.melee.impact);e.hp-=damage};
  for(let i=0;i<180&&s.combo;i++)tickSolo(s,1/60,hit,kind=>beats.push(kind[0]));
  assert.equal(beats.join(''),combos[id].pattern);
  assert.equal(s.meleeCounts.hits,beats.length);assert.equal(s.combo,null);
  assert.equal(s.melee,null);assert(foe.stun>1);assert(foe.hp<3800);
  assert(s.enemies.slice(1).every(e=>e.hp===4000));
  assert(!useSoloMove(s,2));assert(useSoloMove(s,1));
  tickSolo(s,10,hit);
  assert(useSoloMove(s,2));
 }
});

test('solo combos are unavailable to defeated, airborne or squad fighters',()=>{
 const s={...player(),worldWidth:2100};
 for(const props of [{hp:0},{hidden:true},{solo:false},{smokeTime:1},{rollTime:.2},{y:500}]){
  assert(!useSoloMove({...s,...props},2));
 }
 assert(!useSoloMove(s,3));
});

test('the VAMP has a separate low launcher and a three-shot solo salvo that never turns',()=>{
 for(const dir of [-1,1]){
  const s={...player(),dir,mounted:true,convoy:{},shots:[],loadouts:{jinx:{vehicleType:'vamp'}}};
  assert(useSoloMove(s,2));assert.equal(s.shots.length,3);
  const lane=s.ground;const start=s.x;
  s.dir=-dir;s.ground=s.y=520;
  for(const b of s.shots){
   assert(b.rocket);assert.equal(Math.sign(b.vx),dir);assert.equal(b.lane,lane);
   const x=start+dir*520;
   advanceProjectile(b,(x-b.x)/b.vx);
   assert.equal(b.y,lane-104);
   assert(bulletHits({x,y:lane,ground:lane},b));
   assert(!bulletHits({x,y:520,ground:520},b));
  }
 }
});

test('solo flight abilities recharge independently and survive the change of firing lane',()=>{
 const enc=createEncounter({airborne:true}),c=enc.craft;
 enc.rattler.gunTimer=0;c.hp=120;
 assert(!useFlightMove(createEncounter(),0));
 assert(useFlightMove(enc,0));assert(!useFlightMove(enc,0));
 updateAirBattle(enc,new Set(),1/60);
 assert.equal(c.shotsFired,2);assert(enc.projectiles.some(p=>p.team==='enemy'));
 assert(useFlightMove(enc,1));assert(enc.projectiles.every(p=>p.team==='friendly'));
 assert(useFlightMove(enc,2));assert.equal(c.hp,180);
 assert(useFlightMove(enc,3));assert.equal(c.missilesFired,3);
 const launched=enc.projectiles.map(b=>({b,x:b.x,y:b.y,lane:b.lane}));
 for(let n=0;n<30;n++)updateAirBattle(enc,new Set(['w',' ']),1/60);
 for(const {b,x,y,lane} of launched){
  assert(b.x>x);assert.equal(b.y,y);assert.equal(b.lane,lane);
  assert.notEqual(b.lane,c.lane);assert.equal(b.homing,0);
 }
 assert(c.shotsFired>10);
 assert(c.cooldowns.every(cd=>cd>0));
});

test('the planted stance widens the feet, shifts the head forward, and keeps the rifle level',()=>{
 for(const {id} of ROSTER){
  const point=(x,y,t=0)=>stancePoint(id,x,y,t);
  const back=point(-.22,1),front=point(.2,1);
  assert(back.x<-.22&&front.x>.2);
  assert.equal(back.y,1);assert.equal(front.y,1);
  assert.deepEqual(point(.2,1,1),front);
  assert(point(0,.09).x>point(0,.55).x+.09);
  assert(point(0,.09,1).x>point(0,.09).x);
  assert.equal(point(.1,.32,1).y,point(.44,.32,1).y);
 }
});

test('a critical Second Wind still earns the comeback advertised before activation',()=>{
 const s={...player(),hp:28,shots:[{enemy:true}],charges:[],comebackCooldown:0};
 const ready=comebackReady(s);
 assert(ready);assert(useSoloMove(s,1));assert.equal(s.hp,73);
 assert(tryComeback(s,ready));
 assert.equal(s.hp,113);assert.equal(s.shield,3);
 assert.equal(s.shots.length,0);assert(!tryComeback(s,ready));
});

test('a solo mission objective cuts all four ground recharge timers by five seconds',()=>{
 const s={...player(),stage:1,score:0,soloCooldowns:[1,12,7],
  loadouts:{jinx:newLoadout()},op:{count:0,kind:'collect',level:'veteran',points:[{x:600,ground:650,progress:0}]}};
 s.loadouts.jinx.specialCooldown=8;
 assert(capture(s,.1));assert.equal(s.loadouts.jinx.specialCooldown,3);
 assert.deepEqual(s.soloCooldowns,[0,7,2]);
 assert(!capture(s,.1));assert.equal(s.loadouts.jinx.specialCooldown,3);
});

test('solo Recon stuns nearby combatants at contact and leaves reserves alone',()=>{
 const near={hp:150,x:690,y:650,ground:650},far={...near,x:1600},waiting={...near,reserve:true};
 const s={...player(),hero:'stalker',loadouts:{stalker:newLoadout()},enemies:[near,far,waiting]};
 assert(activateSpecial(s,s,{}));
 advanceSpecial(s,s,contact.stalker,{effect:()=>{}});
 assert.equal(s.recon,9);assert.equal(near.stun,1.5);
 assert(!far.stun&&!waiting.stun);
});
