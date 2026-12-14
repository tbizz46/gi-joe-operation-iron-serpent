import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnemies,MISSIONS,CAMPAIGN_ORDER} from '../src/campaign.js';
import {updateBossSpecial} from '../src/specials.js';
import {updateEnemyMotion} from '../src/enemy-motion.js';
import {advanceRunningGear} from '../src/vehicle-wheels.js';
test('Crimson Tower sits between command center and arsenal, with both twins and mixed uniforms',()=>{
 assert.equal(MISSIONS[2].next,10);assert.equal(MISSIONS[10].next,5);assert(CAMPAIGN_ORDER.indexOf(10)<CAMPAIGN_ORDER.indexOf(5));
 const enemies=createEnemies(10),bosses=enemies.filter(e=>e.boss);
 assert.deepEqual(bosses.map(e=>e.name),['TOMAX','XAMOT']);
 for(const sprite of [5,26,27])assert(enemies.some(e=>e.sprite===sprite));
 for(const stage of [1,2,3,4,5,6,10]){const troops=createEnemies(stage);assert(troops.some(e=>e.elite));assert(troops.some(e=>e.sprite===5&&!e.vehicle&&!e.boss));assert(troops.filter(e=>e.elite&&!e.bodyguard).every(e=>e.hp>90&&e.fireInterval<1.5));}
});
test('both twins and elite infantry run, jump and flip without leaving the battlefield',()=>{
 for(const sprite of [24,25,26,27]){const e={sprite,x:1000,y:650,ground:650,hp:100};for(let i=0;i<1800;i++)updateEnemyMotion(e,{x:500,y:650,ground:650},1/120,4400);assert(e.motionCounts.run>0&&e.motionCounts.jump>0&&e.motionCounts.flip>0);assert(e.x>=120&&e.x<=4280);}
});
test('twins telegraph crossfire/flanking and accelerate only after the partner falls',()=>{
 const twins=createEnemies(10).filter(e=>e.boss),s={enemies:twins,x:2500,y:650,ground:650,worldWidth:4400,shots:[]};let warns=0;const hooks={warn:()=>warns++,shot:(...args)=>s.shots.push(args)};
 for(const twin of twins){twin.specialTimer=0;updateBossSpecial(twin,s,.01,hooks);assert(twin.warning);assert.equal(s.shots.length,0);updateBossSpecial(twin,s,1,hooks);assert.equal(twin.specialUses,1);assert(!twin.enraged);s.shots=[];}
 assert.equal(warns,2);assert(twins[1].x<s.x);twins[1].hp=0;twins[0].specialTimer=0;updateBossSpecial(twins[0],s,.01,hooks);updateBossSpecial(twins[0],s,1,hooks);assert(twins[0].enraged);assert.equal(twins[0].specialTimer,3.8);
});
test('running gear stops while parked, reverses on retreat and moves with depth travel',()=>{
 const e={x:100,ground:650};advanceRunningGear(e,100,650);assert.equal(e.wheelTravel,0);e.x=140;advanceRunningGear(e,100,650);assert.equal(e.wheelTravel,40);e.x=100;advanceRunningGear(e,140,650);assert.equal(e.wheelTravel,0);e.ground=680;advanceRunningGear(e,100,650);assert.equal(e.wheelTravel,30);advanceRunningGear(e,100,680);assert.equal(e.wheelTravel,30);
});
