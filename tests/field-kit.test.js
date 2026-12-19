import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_ORDER} from '../src/campaign.js';
import {combatKey,DOJO} from '../src/ninja.js';
import {startMelee,supportBlade,tickMelee} from '../src/close-combat.js';
import {releaseStar,advanceStar} from '../src/dojo-weapons.js';
import {movePlayer} from '../src/movement.js';
import {faceEnemy} from '../src/targeting.js';
import {TOW_OFFSET} from '../src/vehicle-rigs.js';

const actor=(hero,x=560)=>({hero,x,y:650,ground:650,dir:1,hp:125,vy:0});
const actions=(stage,a)=>['f','v'].map(key=>combatKey(stage,a,key));
test('field weapons follow the current Joe across the campaign and stop while mounted',()=>{
 for(const stage of CAMPAIGN_ORDER){
  for(const id of ['snake','jinx']){
   const a=actor(id);
   assert.deepEqual(actions(stage,a),['sword','star']);
   a.mounted=true;
   assert(!startMelee(a,'sword'));assert(!startMelee(a,'star'));
   assert(!supportBlade(a,actor(null,730)));
  }
  assert.deepEqual(actions(stage,actor('duke')),stage===DOJO?['sword','star']:['punch','kick']);
 }
});

test('a field slash plants the feet, commits to one side and deals damage at extension',()=>{
 const a=actor('snake'),front=actor(null,735),back=actor(null,470),far=actor(null,790);
 const hits=[];
 assert(startMelee(a,combatKey(10,a,'f')));
 for(let i=0;i<46;i++){
  movePlayer(a,new Set(['ArrowLeft']),1/60,{jump:true});
  tickMelee(a,1/60,[front,back,far],{hit:(target,damage)=>hits.push({target,damage})});
  if(i<20)assert.equal(hits.length,0);
  if(a.melee)faceEnemy(a,[back]);
  assert.equal(a.x,560);assert.equal(a.y,a.ground);assert.equal(a.dir,1);
 }
 assert.deepEqual(hits,[{target:front,damage:78}]);
});

test('support ninjas throw once at range, switch to their sword up close and leave gunfire to other Joes',()=>{
 for(const id of ['snake','jinx']){
  const a=actor(id),target=actor(null,990),stars=[];
  assert(supportBlade(a,target));
  tickMelee(a,1,[target],{hit:assert.fail,launch:(...args)=>stars.push(releaseStar(...args))});
  assert.equal(stars.length,1);assert(!supportBlade(a,target));
  assert.equal(stars[0].damage,36);
  assert(supportBlade(a,actor(null,700)));assert.equal(a.melee.kind,'sword');
 }
 assert(!supportBlade(actor('duke'),actor(null,900)));
});

test('stars hit at point blank and register against the tractor of a towed gun',()=>{
 const a=actor('jinx');
 a.meleeCounts={hits:0};
 const hit=e=>{e.hp-=36;};
 const close=actor(null,588);
 assert(!advanceStar(releaseStar(a,false,36),.016,[close],1440,hit));
 assert.equal(close.hp,89);
 const rig={...actor(null,910+TOW_OFFSET),vehicle:true,vehicleType:'asp',dir:-1};
 assert(!advanceStar(releaseStar(a,false,36),.3,[rig],1440,hit));
 assert.equal(rig.hp,89);
});
