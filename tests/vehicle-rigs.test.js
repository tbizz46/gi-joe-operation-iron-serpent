import test from 'node:test';import assert from 'node:assert/strict';
import {CAMPAIGN_ORDER,createEnemies} from '../src/campaign.js';
import {TOW_OFFSET,syncTransport,vehicleHitCenters,withinBlast} from '../src/vehicle-rigs.js';
import {updateEnemyMotion} from '../src/enemy-motion.js';
import {bulletHits} from '../src/combat-math.js';
import {projectPoint} from '../src/depth.js';
test('every authored combat vehicle has a named operator and gun pods have a driven transport',()=>{
 for(const stage of CAMPAIGN_ORDER)for(const v of createEnemies(stage).filter(e=>e.vehicle)){
  assert(v.operator);if(v.vehicleType==='asp'){assert.equal(v.operator,'cobra-gunner');assert.equal(v.transport.operator,'cobra-driver');assert.equal(v.transport.type,'stinger');}
 }
});
test('tow team moves, turns and changes lanes as one attached unit; no gun-only movement',()=>{
 const e=createEnemies(7).find(e=>e.vehicleType==='asp');e.x=800;e.y=e.ground=650;
 for(let i=0;i<360;i++){
  const player={x:i<180?500:1600,y:i<180?550:720,ground:i<180?550:720};updateEnemyMotion(e,player,1/60,4900);
  assert(Math.abs(e.transport.x-e.x-e.dir*TOW_OFFSET)<1e-8);assert.equal(e.transport.ground,e.ground);assert.equal(e.transport.y,e.y);assert.equal(e.transport.wheelTravel,e.wheelTravel);assert(e.transport.operator);
  const a=projectPoint(e.x,e.y,e.ground),b=projectPoint(e.transport.x,e.transport.y,e.transport.ground);assert.equal(a.scale,b.scale);
 }
 e.hp=0;syncTransport(e);assert.equal(e.transport.active,false);
});
test('bullets and explosions can damage either the tractor or the gun without double counting',()=>{
 const e={vehicle:true,vehicleType:'asp',dir:1,x:500,y:650,ground:650,hp:350};
 for(const dir of [-1,1]){e.dir=dir;const centers=vehicleHitCenters(e);assert.equal(centers.length,2);
  for(const x of centers){assert(bulletHits(e,{x,y:550,lane:650}));assert(withinBlast(e,x,650,100));assert(!bulletHits(e,{x,y:550,lane:550}));assert(!withinBlast(e,x,550,100,40));}
 }
 assert(!bulletHits({...e,invulnerable:true},{x:500,y:550,lane:650}));
});
