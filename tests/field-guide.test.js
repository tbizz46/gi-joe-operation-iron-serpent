import test from 'node:test';
import assert from 'node:assert/strict';
import {moveGuide} from '../src/action-guide.js';
import {throwGrenade,advanceGrenade} from '../src/projectiles.js';
import {makeScenery,sceneryX} from '../src/scenery.js';
import {MISSIONS} from '../src/campaign.js';
import {projectGround,depthOrder} from '../src/depth.js';

const joe={stage:1,hero:'duke',solo:true};
const guide=(s,air=false,mouse=false)=>Object.fromEntries(moveGuide(s,air,mouse).flat());
test('the key legend follows leader, input method, dojo, boarding and flight',()=>{
 const ground=guide(joe);
 assert.deepEqual([ground.F,ground.V,ground.K,ground['L / Shift']],['Punch','Kick','Grenade','Roll']);
 const field=guide({...joe,hero:'snake'},false,true);
 assert.deepEqual([field.F,field.V,field.W,field.K,field.N],['Sword swing','Throw star','Blade dash','Grenade','Smoke']);
 assert(!field.WASD&&!field.Q);
 const dojo=guide({...joe,stage:11});
 assert.deepEqual([dojo.J,dojo.K,dojo.F,dojo.V],['Punch','Kick','Sword swing','Throw star']);
 assert(!dojo.B&&!dojo.N);
 const driving=guide({...joe,mounted:true});
 assert.equal(driving.E,'Exit');assert(!driving.F&&!driving.V);
 const flight=guide(joe,true);
 assert.equal(flight.K,'Missiles');assert.equal(flight.C,'Dive');assert(!flight.E&&!flight.F);
 const squad=guide({...joe,solo:false,squad:[{hero:'jinx'},{hero:'snake'}]});
 assert.equal(squad.H,'Revive');assert.equal(squad.T,'Blade dash');
});

test('grenades tumble, rebound in their original lane and retain the fuse and range',()=>{
 for(const dir of [-1,1]){
  for(const fps of [20,60,144]){
   const g=throwGrenade({x:0,y:590,ground:590,dir});
   const angle=g.angle;
   advanceGrenade(g,.38);assert(g.angle!==angle&&g.y<440);
   for(let i=0;i<fps;i++){
    advanceGrenade(g,1/fps);
    assert(g.y<=g.lane-11&&g.lane===590);
   }
   assert.equal(g.bounces,1);assert.equal(g.life,0);
   // Original release was 35 units ahead, followed by 1.1 s at 550 units/s.
   assert(Math.abs(g.x*dir-(35+550*1.1))<3);
  }
 }
});

test('new props interleave with the actors in every ground mission and leave the dojo floor open',()=>{
 for(const [stage,m] of Object.entries(MISSIONS)){
  const props=makeScenery(+stage,m.bg,m.width).filter(p=>p.id>=16);
  if(m.bg==='dojo'){
   assert(props.some(p=>p.id===28)&&props.every(p=>p.lane>745));continue;
  }
  const cover=props.filter(p=>p.depth===1);
  assert(cover.length>=3);
  for(const p of cover){
   assert.equal(p.y,projectGround(p.lane));
   assert.equal(sceneryX(p,193),p.x-193);
   const behind={lane:p.lane-6},front={lane:p.lane+6};
   assert.deepEqual(depthOrder([front,p,behind]),[behind,p,front]);
  }
 }
});
