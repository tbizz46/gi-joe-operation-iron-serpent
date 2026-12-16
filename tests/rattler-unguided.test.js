import test from 'node:test';import assert from 'node:assert/strict';
import {createEncounter,updateAirBattle,updateGroundSiege} from '../src/air-combat.js';
const dt=1/120;
const stopFire=e=>{e.rattler.gunTimer=e.rattler.missileTimer=999;};
test('Rattler bullets and missiles never steer in altitude or depth after launch',()=>{const e=createEncounter({airborne:true});e.craft.protection=999;e.rattler.gunTimer=0;e.rattler.lockTime=.001;e.rattler.lockTarget={x:e.craft.x,y:e.craft.y,lane:e.craft.lane};e.rattler.missileTimer=999;updateAirBattle(e,new Set(),dt);stopFire(e);const shots=e.projectiles.filter(p=>p.team==='enemy');assert(shots.some(p=>p.kind==='bullet'));assert(shots.some(p=>p.kind==='missile'));const velocities=shots.map(p=>({vx:p.vx,vy:p.vy,vlane:p.vlane}));assert(shots.every(p=>p.homing===0));for(let i=0;i<60;i++){updateAirBattle(e,new Set(['d','w',' ']),dt);shots.forEach((p,j)=>assert.deepEqual({vx:p.vx,vy:p.vy,vlane:p.vlane},velocities[j]));}assert(e.craft.lane<650);assert(e.craft.altitude>200);assert(shots.some(p=>p.life>0));});
test('the warning marks a fixed horizontal pass, regardless of the pilot location',()=>{
 const runs=[500,745].map(lane=>{
  const e=createEncounter({airborne:true});e.craft.protection=999;e.craft.lane=lane;
  e.rattler.gunTimer=e.rattler.missileTimer=0;
  updateAirBattle(e,new Set(),dt);
  const marked={...e.rattler.lockTarget};
  for(let i=0;i<120&&!e.rattler.missilesFired;i++){
   updateAirBattle(e,new Set([lane===500?'s':'w']),dt);
   assert.deepEqual(e.rattler.lockTarget,marked);
  }
  assert.equal(e.rattler.missilesFired,2);
  for(const p of e.projectiles){
   assert.equal(p.vy,0);assert.equal(p.vlane,0);assert.equal(p.homing,0);
   if(p.kind==='missile'){assert.equal(p.lane,marked.lane);assert.equal(Math.abs(p.y-marked.y),4);}
  }
  return e.projectiles;
 });
 assert.deepEqual(runs[0],runs[1]);
});
test('moving out of a marked volley avoids damage while a stationary target can still be hit',()=>{for(const moving of [false,true]){const e=createEncounter({airborne:true});e.craft.protection=0;e.rattler.gunTimer=999;e.rattler.lockTime=.001;e.rattler.lockTarget={x:e.craft.x,y:e.craft.y,lane:e.craft.lane};e.rattler.missileTimer=999;updateAirBattle(e,new Set(),dt);stopFire(e);for(let i=0;i<480;i++)updateAirBattle(e,new Set(moving?['w',' ']:[]),dt);if(moving)assert.equal(e.craft.hp,e.craft.max);else assert(e.craft.hp<e.craft.max);}});
test('ground strafing bullets and missiles also retain their original velocities',()=>{const e=createEncounter(),p={x:2700,y:650,ground:650,invulnerable:true,damage:0};e.groundGun=e.groundMissile=0;updateGroundSiege(e,p,dt);e.groundGun=e.groundMissile=999;const shots=e.projectiles.map(b=>({b,vx:b.vx,vy:b.vy,vlane:b.vlane}));assert(shots.some(s=>s.b.kind==='missile'));p.x=2900;p.ground=500;p.y=400;for(let i=0;i<30;i++)updateGroundSiege(e,p,dt);for(const s of shots){assert.equal(s.b.homing,0);assert.equal(s.b.vx,s.vx);assert.equal(s.b.vy,s.vy);assert.equal(s.b.vlane,s.vlane);}});
