import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_ORDER,MISSIONS} from '../src/campaign.js';
import {depthOrder,projectPoint} from '../src/depth.js';
import {makeScenery,sceneryResponse,sceneryX} from '../src/scenery.js';

const layout=stage=>makeScenery(stage,MISSIONS[stage].bg,MISSIONS[stage].width);
const bush=layout(1).find(p=>p.depth===1);
test('every mission has repeatable scenery, with an open dojo floor',()=>{
 for(const stage of CAMPAIGN_ORDER){
  const items=layout(stage);
  assert.deepEqual(items,layout(stage));
  assert(items.some(p=>p.depth===2));
  assert(items.every(p=>p.w>0&&p.h>0&&Number.isFinite(p.x+p.y)));
  if(stage===11)assert(items.every(p=>p.depth>1));
  else assert(items.some(p=>p.depth===1));
 }
});
test('a prop stays rooted on the ground as actors pass behind and in front',()=>{
 const far={lane:bush.lane-1,order:2},near={lane:bush.lane+1,order:2};
 assert.deepEqual(depthOrder([near,bush,far]),[far,bush,near]);
 for(const camera of [0,50,300,450]){
  const foot=projectPoint(bush.x,bush.lane,bush.lane,camera);
  assert.equal(sceneryX(bush,camera),foot.x);
  assert.equal(bush.y,foot.y);
 }
});
test('distant foliage moves slowly and both foreground layers pass faster than the player',()=>{
 const travel=[0,1,2,3].map(d=>{
  const prop=layout(4).find(p=>p.depth===d);
  return sceneryX(prop,0)-sceneryX(prop,100);
 });
 assert(travel[0]>0&&travel[0]<travel[1]&&travel[1]===100);
 assert(travel[1]<travel[2]&&travel[2]<travel[3]);
});
test('leaves bend with a runner, stay still for airborne actors and fade near crouching actors and loot',()=>{
 const x=sceneryX(bush,200);
 const pass=overrides=>sceneryResponse(bush,x,[{screenX:x,entity:{
  x:bush.x,ground:bush.lane-1,moveDir:1,run:1,...overrides
 }}],[]);
 assert(pass({}).brush>0);
 assert(pass({moveDir:-1}).brush<0);
 assert.equal(pass({air:100}).brush,0);
 assert(pass({duck:true}).alpha<pass({}).alpha);
 assert.equal(pass({ground:bush.lane+2,duck:true}).alpha,1);
 const marker=(screenX,ground)=>sceneryResponse(bush,x,[],[{screenX,ground}]).alpha;
 assert(marker(x,bush.lane-5)<.3);
 assert.equal(marker(x+400,bush.lane-5),1);
 assert.equal(marker(x,bush.lane+10),1);
 assert.equal(marker(x,500),1);
});

test('tower cases follow the floor and both near layers frame the playfield',()=>{
 const tower=layout(10);
 assert(tower.every(p=>p.depth>0));
 for(const prop of tower.filter(p=>p.depth===1)){
  const foot=projectPoint(prop.x,prop.lane,prop.lane,495);
  assert.equal(sceneryX(prop,495),foot.x);
  assert.equal(prop.y,foot.y);
  assert(foot.y>440);
 }
 assert(tower.some(p=>p.depth===1&&p.lane>690&&p.w>=182));
 for(const depth of [2,3])assert(tower.filter(p=>p.depth===depth).length>=5);
});
