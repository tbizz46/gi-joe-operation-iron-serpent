import test from 'node:test';
import assert from 'node:assert/strict';
import {DOJO,disappear,tickSmoke} from '../src/ninja.js';
import {createEnemies,MISSIONS} from '../src/campaign.js';
import {nearestTarget} from '../src/targeting.js';
import {startMelee} from '../src/close-combat.js';
const squad=()=>({stage:DOJO,enemies:createEnemies(DOJO),x:540,ground:650,hp:125,hero:'snake',squad:[{hero:'jinx',hp:125},{hero:'duke',hp:125}],smokeClouds:[]});
test('The dojo separates Storm Shadow from Major Bludd and regular troops',()=>{
 assert.equal(MISSIONS[4].next,DOJO);
 assert.equal(MISSIONS[DOJO].next,2);
 assert.deepEqual(createEnemies(DOJO).filter(e=>e.boss).map(e=>e.power),['shadow']);
 assert.deepEqual(createEnemies(2).filter(e=>e.boss).map(e=>e.power),['bludd']);
});
test('Ninjas vanish independently and recover targetability before smoke is ready again',()=>{
 const s=squad();
 assert(disappear(s,s));assert(disappear(s,s.squad[0]));assert(!disappear(s,s.squad[1]));
 assert(!nearestTarget(s.enemies[0],[s]));assert(!startMelee(s));
 tickSmoke(s,2.1);assert.equal(nearestTarget(s.enemies[0],[s]),s);
 assert(!disappear(s,s));tickSmoke(s,6);assert(disappear(s,s));
});
test('Storm Shadow disappears and comes back in the arena with a recovery window',()=>{
 const s=squad(),boss=s.enemies[0];tickSmoke(s,3.3);assert(boss.smokeTime>0);
 tickSmoke(s,1.1);assert.equal(boss.smokeTime,0);assert(boss.stun>0);assert.equal(boss.x,725);
});

import {prepareEncounters,updateEncounters} from '../src/encounters.js';
import {updateEnemyMotion} from '../src/enemy-motion.js';
import {enemyMelee} from '../src/close-combat.js';
function dojoFight(){
 const s=squad();
 s.encounters=prepareEncounters(s.enemies,DOJO,1440);
 return s;
}
test('two ninja guards attack in melee from opposite sides and each has one replacement',()=>{
 const s=dojoFight(),guards=s.enemies.filter(e=>e.dojoGuard);
 assert.equal(guards.length,4);
 assert.equal(updateEncounters(s,.01),null);
 assert.deepEqual(guards.filter(e=>!e.reserve).map(e=>e.attackSide),[-1,1]);
 for(const guard of guards.slice(0,2)){
  const target={x:610,y:650,ground:650};
  for(let i=0;i<360&&!guard.melee;i++){
   updateEnemyMotion(guard,target,1/60,1440);
   enemyMelee(guard,target);
  }
  assert(guard.melee);
  guard.hp=0;
  assert.equal(updateEncounters(s,.01),'reinforce');
  assert.equal(guards.filter(e=>e.attackSide===guard.attackSide&&e.hp>0&&!e.reserve).length,1);
  assert.equal(updateEncounters(s,.01),null);
 }
 assert.equal(s.smokeClouds.length,2);
});
test('wounding or defeating the master brings in all remaining guards exactly once',()=>{
 for(const health of [0,.5]){
  const s=dojoFight(),master=s.enemies[0];
  master.hp=master.max*health;
  assert.equal(updateEncounters(s,.01),'reinforce');
  assert(s.enemies.every(e=>!e.reserve));
  assert.equal(updateEncounters(s,.01),null);
  assert.equal(s.smokeClouds.length,2);
  assert(s.enemies.some(e=>e.hp>0));
 }
});
