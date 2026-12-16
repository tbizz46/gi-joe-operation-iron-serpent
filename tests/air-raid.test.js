import {vehicleShot} from '../src/ground-vehicles.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {createEnemies} from '../src/campaign.js';import {prepareEncounters,updateEncounters} from '../src/encounters.js';
import {updateEnemyMotion} from '../src/enemy-motion.js';import {aimPose} from '../src/target-pose.js';import {trackTarget} from '../src/targeting.js';
import {bulletHits} from '../src/combat-math.js';import {gunMuzzle,createGunshot} from '../src/combat-feedback.js';
import {advanceProjectile} from '../src/projectiles.js';import {collectDrop,spendRound,newLoadout,createDrop} from '../src/arsenal.js';
test('outdoor missions mix finite piloted glider pairs with ground forces, interiors stay clear',()=>{for(const stage of [1,3,4,5,6,7,10]){const es=createEnemies(stage),gliders=es.filter(e=>e.glider);assert.equal(gliders.length,4);assert(gliders.every(e=>e.operator&&e.hp>0));assert(es.some(e=>!e.glider&&!e.boss));}assert(!createEnemies(2).some(e=>e.glider));});
test('every main villain has longer endurance and a themed personal detail; Zartan has three named Dreadnoks',()=>{for(const stage of [2,4,5,6,8,9,10]){const es=createEnemies(stage);for(const b of es.filter(e=>e.boss)){if(b.power==='bludd')assert.equal(b.max,1200);else assert(b.max>=1400);assert.equal(b.hp,b.max);const guards=es.filter(e=>e.bodyguard&&e.leader===b.power);assert.equal(guards.length,3);assert(guards.every(e=>e.uniform&&e.hp===220));}}assert.deepEqual(createEnemies(4).filter(e=>e.leader==='zartan').map(e=>e.name),['BUZZER','RIPPER','TORCH']);});
test('personal details wait for their commander, then enter once from both sides independently of marching waves',()=>{const s={x:180,y:650,ground:650,camera:0,worldWidth:4000,enemies:createEnemies(4)};s.encounters=prepareEncounters(s.enemies,4,4000);updateEncounters(s,.1);assert(s.enemies.filter(e=>e.bodyguard).every(e=>e.reserve));const queue=s.encounters.queue.length;s.x=2800;s.camera=2100;updateEncounters(s,.1);const detail=s.enemies.filter(e=>e.leader==='zartan');assert(detail.every(e=>!e.reserve&&e.entering));assert(detail.some(e=>e.attackSide===-1)&&detail.some(e=>e.attackSide===1));assert.equal(s.encounters.queue.length,queue);detail[0].hp=0;updateEncounters(s,.1);assert.equal(detail[0].hp,0);});
test('gliders keep depth scale in a lane, fly above troops, and can be hit only at their actual altitude',()=>{const e=createEnemies(1).find(e=>e.glider),p={x:500,y:650,ground:650};e.entering=false;e.x=850;const xs=[];for(let i=0;i<180;i++){updateEnemyMotion(e,p,1/60,3360);xs.push(e.x);assert(e.ground-e.y>=52);}assert(Math.max(...xs)>Math.min(...xs));assert(bulletHits(e,{x:e.x,y:e.y-55,lane:e.ground}));assert(bulletHits(e,{x:e.x,y:e.ground-104,lane:e.ground}));assert(!bulletHits(e,{x:e.x,y:e.y-55,lane:500}));});
test('soldiers face gliders without lifting their shots in either direction',()=>{
 for(const dir of [-1,1]){
  const p={x:600,y:650,ground:650,dir:-dir},e={x:600+dir*210,y:365,ground:650,glider:true};
  trackTarget(p,e);
  assert.equal(p.dir,dir);
  assert.equal(aimPose(p).angle,0);
  assert.equal(gunMuzzle(p).y,546);
  const b=createGunshot(p,{kind:'rifle',damage:14});
  advanceProjectile(b,(e.x-b.x)/b.vx);
  assert.equal(b.y,546);
  assert(!bulletHits(e,b));
  assert(bulletHits({...e,y:590},b));
 }
});
test('grenade launcher pickup consumes its own ammo, has a visible muzzle and gravity bends its rounds',()=>{const l=newLoadout();collectDrop(l,{kind:'grenade'});assert.equal(l.weapon,'grenade');const b=createGunshot({x:500,y:650,ground:650,dir:1},spendRound(l));assert(b.grenade&&!b.rocket);assert.equal(l.ammo.grenade,11);b.gravity=320;b.vy=-100;const y=b.y;advanceProjectile(b,.1);assert(b.y<y&&b.vy>-100);advanceProjectile(b,1);assert(b.vy>0);assert.equal(createDrop({x:600,ground:650},6).kind,'grenade');collectDrop(l,{kind:'ammo'});assert.equal(l.ammo.grenade,15);});

test('mounted shots stay at launch height even with a focused airborne target',()=>{
 for(const type of ['vamp','mobat','ram','awe'])for(const missile of [false,true]){
  const focus={x:1050,y:390,ground:570,glider:true,hp:240};
  const s={hero:'duke',x:600,y:650,ground:650,dir:1,loadouts:{duke:{vehicleType:type}},enemies:[focus],focus};
  const b=vehicleShot(s,s,missile),height=b.y;
  advanceProjectile(b,(1050-b.x)/b.vx);
  assert.equal(b.y,height);assert.equal(b.lane,650);assert(!bulletHits(focus,b));
 }
});
