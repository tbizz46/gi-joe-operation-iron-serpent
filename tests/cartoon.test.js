import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import atlas from '../src/cartoon-frames.json' with {type:'json'};
import {recruits} from '../src/recruits.js';
import {castEnemies,createEnemies} from '../src/campaign.js';
import {soloEnemies} from '../src/solo.js';

test('every recruit has field and fighting poses and all cartoon sheets ship',()=>{
 for(const {sprite} of recruits){
  assert.equal(atlas.field[sprite].length,5);
  assert.equal(atlas.fight[sprite].length,5);
 }
 for(const rows of Object.values(atlas))for(const [name,...poses] of Object.values(rows)){
  assert(existsSync(new URL('../public/assets/cartoon/'+name+'.webp',import.meta.url)),name);
  for(const pose of poses){
   assert.equal(pose.length,7);
   assert(pose.every(Number.isFinite)&&pose[2]>0&&pose[3]>0&&pose[6]>0);
  }
 }
});

test('guest characters appear in both squad and solo campaigns without displacing bosses',()=>{
 for(const solo of [true,false])for(const [stage,ids] of [[2,[50]],[3,[51]],[4,[47,48,49]],[8,[23,52]]]){
  const group=createEnemies(stage),wave=solo?soloEnemies(group):group;
  const bosses=wave.filter(e=>e.boss).map(e=>e.sprite);
  castEnemies(wave,stage);
  assert.deepEqual(wave.filter(e=>e.boss).map(e=>e.sprite),bosses);
  for(const id of ids)assert(wave.some(e=>e.sprite===id));
 }
});
