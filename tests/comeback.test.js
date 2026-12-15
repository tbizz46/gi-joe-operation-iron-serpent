import test from 'node:test';
import assert from 'node:assert/strict';
import {comebackReady,tryComeback} from '../src/comeback.js';
import {advanceSpecial,activateSpecial} from '../src/specials.js';

const squad=()=>({hp:125,hero:'doc',squad:[{hp:51,poison:4},{hp:120}],shots:[{enemy:true},{enemy:false}],charges:[{enemy:true},{enemy:false}],loadouts:{doc:{specialUses:0}},enemies:[]});

test('low health triggers a shared, capped rescue that leaves friendly attacks intact',()=>{
 const s=squad();
 assert.equal(tryComeback(s),false);
 s.squad[0].hp=50;
 assert(tryComeback(s));
 assert.deepEqual([s,...s.squad].map(a=>a.hp),[125,90,125]);
 assert.equal(s.squad[0].poison,0);
 assert.equal(s.shield,3);
 assert.equal(s.rally,5);
 assert.deepEqual(s.shots,[{enemy:false}]);
 assert.deepEqual(s.charges,[{enemy:false}]);
 s.hp=10;
 assert.equal(tryComeback(s),false);
 assert.equal(s.hp,10);
 assert.equal(s.comebackCooldown,15);
});
test('fallen allies enable comeback but still need a revive, even with Doc',()=>{
 const s=squad();
 s.squad[1].hp=0;
 assert(comebackReady(s));
 assert(activateSpecial(s,s,{}));
 advanceSpecial(s,s,.6,{effect(){}});
 assert.equal(s.squad[0].hp,116);
 assert.equal(s.squad[0].poison,0);
 assert(tryComeback(s));
 assert.equal(s.squad[1].hp,0);
});
test('damaged vehicles receive armor within their limits',()=>{
 const s=squad();
 s.mounted=true;
 s.loadouts.doc={vehicleType:'ram',vehicleHP:80};
 assert(tryComeback(s));
 assert.equal(s.loadouts.doc.vehicleHP,160);
});
