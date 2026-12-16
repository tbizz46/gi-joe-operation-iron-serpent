import test from 'node:test';
import assert from 'node:assert/strict';
import {createEncounter,canBoard,beginBoarding,updateBoarding,updateAirBattle,updateGroundSiege,AIRFIELD_X,FLIGHT_BOUNDS,RATTLER_MAX_HP} from '../src/air-combat.js';
import {faceEnemy,nearestTarget} from '../src/targeting.js';
import {movePlayer} from '../src/movement.js';
import {createEnemies,MISSIONS} from '../src/campaign.js';
function advance(enc,seconds,options={}){for(let i=0;i<Math.ceil(seconds*120);i++)updateAirBattle(enc,new Set(),1/120,options);}
function noEnemyFire(enc){enc.rattler.gunTimer=999;enc.rattler.missileTimer=999;}
test('boarding requires proximity to the craft and both feet on the ground',()=>{
 const enc=createEncounter(),p={x:180,y:650,ground:650};assert(!canBoard(enc,p));p.x=AIRFIELD_X-100;assert(canBoard(enc,p));p.y-=40;assert(!canBoard(enc,p));p.y=650;p.ground=520;assert(!canBoard(enc,p));
});
test('the entire crew visibly boards before the craft launches into flight',()=>{
 const enc=createEncounter(),p={x:AIRFIELD_X-100,y:650,ground:650},squad=[{x:AIRFIELD_X-200,y:660,ground:660},{x:AIRFIELD_X-300,y:630,ground:630}];
 assert(beginBoarding(enc,p,squad,2300));updateBoarding(enc,p,squad,.6);assert.equal(enc.phase,'boarding');assert(enc.crewAboard<3);
 for(let i=0;i<350;i++)updateBoarding(enc,p,squad,1/120);
 assert.equal(enc.phase,'flight');assert.equal(enc.crewAboard,3);assert(p.hidden&&squad.every(m=>m.hidden));assert.equal(enc.craft.x,350);assert.equal(enc.craft.y,450);
});
test('flight controls are bounded in both axes and use gradual acceleration',()=>{
 const enc=createEncounter({airborne:true});noEnemyFire(enc);
 for(let i=0;i<180;i++)updateAirBattle(enc,new Set(['a','w']),1/120);
 assert.equal(enc.craft.x,FLIGHT_BOUNDS.left);assert.equal(enc.craft.lane,500);assert.equal(enc.craft.y,300);
 for(let i=0;i<400;i++)updateAirBattle(enc,new Set(['d','s']),1/120);
 assert.equal(enc.craft.x,FLIGHT_BOUNDS.right);assert.equal(enc.craft.lane,745);assert.equal(enc.craft.y,545);
});
test('level cannons damage the Rattler when lined up',()=>{
 const enc=createEncounter({airborne:true});noEnemyFire(enc);enc.craft.lane=575;enc.craft.altitude=310;
 updateAirBattle(enc,new Set(),1/120,{fire:true});const shot=enc.projectiles.find(p=>p.team==='friendly');assert(shot.vx>0);assert.equal(shot.vy,0);assert.equal(shot.vlane,0);
 advance(enc,1.2);assert(enc.rattler.hp<RATTLER_MAX_HP);assert.equal(enc.craft.shotsFired,2);
});
test('straight missiles have a real reload interval and damage the Rattler',()=>{
 const enc=createEncounter({airborne:true});noEnemyFire(enc);enc.craft.lane=640;enc.craft.altitude=310;
 updateAirBattle(enc,new Set(),1/120,{missile:true});assert.equal(enc.craft.missilesFired,1);advance(enc,.5,{missile:true});assert.equal(enc.craft.missilesFired,1);
 advance(enc,2);assert(enc.rattler.hp<RATTLER_MAX_HP);updateAirBattle(enc,new Set(),1/120,{missile:true});assert.equal(enc.craft.missilesFired,2);
});
test('the Rattler uses both cannons and missiles',()=>{
 const enc=createEncounter({airborne:true});enc.craft.protection=100;advance(enc,9);
 assert(enc.rattler.shotsFired>0);assert(enc.rattler.missilesFired>0);
});
test('flares cancel volley warnings, destroy nearby missiles and enforce cooldown',()=>{
 const enc=createEncounter({airborne:true});noEnemyFire(enc);enc.rattler.lockTime=.8;
 enc.projectiles.push({id:1,x:enc.craft.x+150,y:enc.craft.y,vx:-200,vy:0,team:'enemy',kind:'missile',damage:24,life:5,homing:0,age:0});
 updateAirBattle(enc,new Set(),1/120,{flares:true});assert.equal(enc.craft.flaresUsed,1);assert.equal(enc.rattler.lockTime,0);assert.equal(enc.projectiles.length,0);assert(enc.craft.protection>0);
 advance(enc,.5,{flares:true});assert.equal(enc.craft.flaresUsed,1);advance(enc,3);updateAirBattle(enc,new Set(),1/120,{flares:true});assert.equal(enc.craft.flaresUsed,2);
});
test('expired projectiles cannot inflict aircraft damage',()=>{
 const enc=createEncounter({airborne:true});noEnemyFire(enc);enc.craft.protection=0;
 enc.projectiles.push({x:enc.craft.x,y:enc.craft.y,vx:0,vy:0,team:'enemy',kind:'bullet',damage:20,life:.001,homing:0,age:0});
 updateAirBattle(enc,new Set(),1/60);assert.equal(enc.craft.hp,enc.craft.max);assert.equal(enc.projectiles.length,0);
});
test('a moving pilot can defeat the final Rattler using guns, missiles and flares',()=>{
 const enc=createEncounter({airborne:true});
 for(let i=0;i<60*45&&enc.phase==='flight';i++){const {craft:c,rattler:r}=enc;
  const gap=r.y+.4*(r.lane-650)-c.y-.4*(c.lane-650)-80;
  updateAirBattle(enc,new Set([gap>0?'s':'w']),1/60,{fire:true,missile:true,flares:i%180===0});}
 assert.equal(enc.phase,'victory');assert.equal(enc.rattler.hp,0);assert(enc.craft.hp>0);advance(enc,2.2);assert(enc.destroyTime>2);
});
test('the jungle approach is longer than the old interior and has a new wave',()=>{
 assert.equal(createEnemies(3).length,28);assert(createEnemies(3).every(e=>e.hp>0));assert.equal(MISSIONS[3].name,'JUNGLE SIEGE');
 const p={x:2000,y:650,ground:650,vy:0,dir:1,stage:3,rollTime:0,rollCooldown:0};movePlayer(p,new Set(['d']),1/60);assert(p.x>2000);
});
test('the ground Rattler attacks only as the squad approaches the airfield',()=>{
 const enc=createEncounter(),p={x:180,y:650,ground:650,damage:0};for(let i=0;i<600;i++)updateGroundSiege(enc,p,1/120);assert.equal(enc.rattler.shotsFired,0);
 p.x=2700;for(let i=0;i<600;i++)updateGroundSiege(enc,p,1/120);assert(enc.rattler.shotsFired>0);assert(enc.rattler.missilesFired>0);
});
test('soldiers face enemies on either side, independently of movement direction',()=>{
 const soldier={x:1000,y:650,ground:650,vy:0,dir:1,stage:2,rollTime:0,rollCooldown:0};
 movePlayer(soldier,new Set(['a']),1/60);const retreatX=soldier.x;faceEnemy(soldier,[{x:1400,ground:650,hp:100}]);assert.equal(soldier.dir,1);assert(retreatX<1000);
 movePlayer(soldier,new Set(['d']),1/60);faceEnemy(soldier,[{x:800,ground:650,hp:100}]);assert.equal(soldier.dir,-1);
});
test('automatic facing ignores defeated enemies and preserves a roll direction',()=>{
 const soldier={x:500,y:650,ground:650,dir:1,rollTime:0},dead={x:490,ground:650,hp:0},live={x:800,ground:650,hp:50};
 assert.equal(nearestTarget(soldier,[dead,live]),live);faceEnemy(soldier,[dead,live]);assert.equal(soldier.dir,1);soldier.rollTime=.3;faceEnemy(soldier,[{x:200,ground:650,hp:20}]);assert.equal(soldier.dir,1);
});

test('H.I.S.S. tanks use a wider armored hitbox and still respect firing lanes',async()=>{
 const {bulletHits}=await import('../src/combat-math.js');
 const tank=createEnemies(3).find(e=>e.vehicle);assert.equal(tank.name,'COBRA H.I.S.S.');assert.equal(tank.hp,280);
 assert(bulletHits(tank,{x:tank.x+100,y:tank.y-100,lane:tank.ground}));
 assert(!bulletHits(tank,{x:tank.x+150,y:tank.y-100,lane:tank.ground}));
 assert(!bulletHits(tank,{x:tank.x,y:tank.y-100,lane:tank.ground+70}));
});
