import test from 'node:test';
import assert from 'node:assert/strict';
import {movePlayer,moveSquad,hitHeight,muzzleHeight,FLOOR_MIN,FLOOR_MAX} from '../src/movement.js';
import {bulletHits} from '../src/combat-math.js';
const soldier=()=>({x:180,y:650,ground:650,vy:0,dir:1,stage:1,rollTime:0,rollCooldown:0,squad:[]});
function advance(s,keys,seconds){for(let t=0;t<seconds-1e-8;t+=1/120)movePlayer(s,new Set(keys),1/120);}
test('moving up/down stays grounded, stops at floor edges, and is separate from jumping',()=>{
 const s=soldier();advance(s,['w'],2);assert.equal(s.ground,FLOOR_MIN);assert.equal(s.y,s.ground);assert.equal(s.air,0);
 advance(s,['s'],2);assert.equal(s.ground,FLOOR_MAX);assert.equal(s.y,s.ground);
 movePlayer(s,new Set(),1/60,{jump:true});assert(s.y<s.ground);assert(s.air>0);
});
test('diagonal movement uses the same travel budget as straight movement',()=>{
 const straight=soldier(),diagonal=soldier();advance(straight,['d'],.4);advance(diagonal,['d','w'],.4);
 const distance=Math.hypot(diagonal.x-180,(diagonal.ground-650)/.75);assert(Math.abs(distance-(straight.x-180))<1e-6);
});
test('ducking lowers the hitbox and firing height, slows movement and prevents jumping',()=>{
 const s=soldier();movePlayer(s,new Set(['c']),1/60,{jump:true});assert(s.duck);assert.equal(s.air,0);assert.equal(hitHeight(s),78);assert.equal(muzzleHeight(s),51);
 const start=s.x;advance(s,['c','d'],.5);assert(Math.abs(s.x-start-65)<1e-6);
});
test('a standing shot misses a ducked character; a low shot still hits',()=>{
 const s=soldier(),high={x:s.x,y:s.ground-104,lane:s.ground};assert(bulletHits(s,high));
 movePlayer(s,new Set(['c']),1/60);assert(!bulletHits(s,high));assert(bulletHits(s,{...high,y:s.ground-45}));
});
test('a different firing lane cannot hit an overlapping screen position',()=>{
 const s=soldier();assert(!bulletHits(s,{x:s.x,y:s.y-80,lane:s.ground+40}));assert(bulletHits(s,{x:s.x,y:s.y-80,lane:s.ground+14}));
});
test('roll gives a finite invulnerability window and cannot be chained through cooldown',()=>{
 const s=soldier();movePlayer(s,new Set(['d']),1/60,{roll:true});assert(s.rollTime>0);assert(s.invulnerable);assert(!bulletHits(s,{x:s.x,y:s.y-30,lane:s.ground}));
 advance(s,[],.4);assert(s.rollTime>0);assert(!s.invulnerable);advance(s,[],.2);assert.equal(s.rollTime,0);assert(s.rollCooldown>0);
 movePlayer(s,new Set(),1/60,{roll:true});assert.equal(s.rollTime,0);advance(s,[],1);movePlayer(s,new Set(),1/60,{roll:true});assert(s.rollTime>0);
});
test('airborne soldiers cannot start a roll and jumping follows the moving floor lane',()=>{
 const s=soldier();movePlayer(s,new Set(),1/60,{jump:true});const air=s.air;
 movePlayer(s,new Set(['w']),1/60,{roll:true});assert.equal(s.rollTime,0);assert(s.air>air);assert(s.ground<650);
 advance(s,[],1);assert.equal(s.y,s.ground);assert.equal(s.air,0);
});
test('roll respects both world and depth boundaries',()=>{
 const s=soldier();s.x=3220;s.ground=740;s.y=740;movePlayer(s,new Set(['d','s']),1/60,{roll:true});advance(s,[],.6);
 assert.equal(s.x,3230);assert.equal(s.ground,FLOOR_MAX);assert.equal(s.y,s.ground);
});
test('squad follows both axes and ducks after landing',()=>{
 const s=soldier();s.x=500;s.ground=530;s.y=530;s.duck=true;s.squad=[{...soldier(),x:80,jumpDelay:-1,rollDelay:-1}];
 for(let i=0;i<240;i++)moveSquad(s,1/120);
 const mate=s.squad[0];assert(Math.abs(mate.x-400)<.01);assert(Math.abs(mate.ground-544)<.01);assert(mate.duck);assert.equal(mate.y,mate.ground);
});

test('a squad roll queued during landing starts as soon as feet touch the floor',()=>{
 const s=soldier();s.rollDX=1;s.rollDY=0;s.squad=[{...soldier(),x:80,y:620,vy:300,jumpDelay:-1,rollDelay:0}];
 moveSquad(s,1/120);assert.equal(s.squad[0].rollTime,0);assert.equal(s.squad[0].rollDelay,0);
 for(let i=0;i<30;i++)moveSquad(s,1/120);
 assert(s.squad[0].rollTime>0);assert.equal(s.squad[0].rollDelay,-1);
});
