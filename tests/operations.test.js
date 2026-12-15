import test from 'node:test';
import assert from 'node:assert/strict';
import {beginOperation,award,levels,capture,recordClear,readRecord,cycleFocus} from '../src/operations.js';
import {createEnemies,MISSIONS,CAMPAIGN_ORDER} from '../src/campaign.js';

function session(stage,level='veteran'){
 const s={hero:'a',stage,worldWidth:MISSIONS[stage].width,elapsed:0,score:0,hp:100,squad:[{hero:'b',hp:100},{hero:'c',hp:100}],enemies:createEnemies(stage),loadouts:{}};
 for(const id of 'abc')s.loadouts[id]={ammo:{rifle:10},specialCooldown:9};
 beginOperation(s,level);
 return s;
}
test('all eleven chapters have reachable optional targets and award their bonuses once',()=>{
 for(const id of CAMPAIGN_ORDER){
  const s=session(id);
  for(const p of s.op.points){
   assert(p.x>100&&p.x<s.worldWidth-100&&p.ground>500&&p.ground<745);
   s.x=p.x;s.ground=p.ground+70;
   assert(!capture(s,2));
   s.ground=p.ground;
   if(s.op.kind==='hold'){assert(!capture(s,.5));s.x+=100;capture(s,1);s.x=p.x;assert(!capture(s,.8));}
   assert(capture(s,1));assert(!capture(s,2));
  }
  assert.equal(s.score,2250);assert.equal(s.loadouts.c.ammo.rifle,id===11?10:100);
  const r={medals:{}};assert.equal(recordClear(s,r,MISSIONS[id].next),3);
  const retry=session(id);retry.squad[0].hp=0;
  assert.equal(recordClear(retry,r,MISSIONS[id].next),1);assert.equal(r.medals[id].stars,3);
  assert.equal(r.medals[id].score,2250);
 }
});
test('difficulty scales the mission roster and timed chains reset',()=>{
 const values=Object.keys(levels).map(key=>session(1,key).enemies[0].hp);
 assert(values[0]<values[1]&&values[1]<values[2]);
 const s=session(1);award(s,100);award(s,100);assert.equal(s.score,225);
 s.elapsed=4;award(s,100);assert.equal(s.score,325);
});
test('focus cycles through active enemies and returns to automatic targeting',()=>{
 const s=session(1);s.camera=0;s.x=500;
 const a={x:400,hp:10},b={x:1000,hp:20};
 s.enemies=[a,{x:500,hp:0},{x:700,reserve:true,hp:10},b,{x:2500,hp:30}];
 assert.equal(cycleFocus(s),a);assert.equal(cycleFocus(s),b);assert.equal(cycleFocus(s),null);
});
test('a blocked storage provider still allows play, valid records restore the checkpoint',()=>{
 assert.equal(readRecord({getItem(){throw Error('blocked')}}).next,null);
 const r={next:10,level:'elite',medals:{2:{stars:3,score:4000}}};
 assert.deepEqual(readRecord({getItem:()=>JSON.stringify(r)}),r);
});
