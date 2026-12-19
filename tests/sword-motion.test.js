import test from 'node:test';
import assert from 'node:assert/strict';
import {swordPose} from '../src/sword-motion.js';
import {MELEE,startMelee,tickMelee} from '../src/close-combat.js';
import {bladeGuard} from '../src/ninja.js';
import {fieldPose} from '../src/field-motion.js';
import {activateSpecial,advanceSpecial,contact,SPECIAL_DURATION} from '../src/specials.js';

const slash={kind:'sword',...MELEE.sword};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
test('both sword timings release the second hand, draw back and strike on contact',()=>{
 for(const move of [slash,{kind:'sword',impact:contact.snake,duration:SPECIAL_DURATION}]){
  const pose=time=>swordPose({...move,time});
  const guard=pose(0),wind=pose(move.impact*.6),cut=pose(move.impact);
  assert.deepEqual(guard,pose(move.duration));
  assert(Math.abs(distance(guard.hand,guard.offHand)-23)<.01);
  assert(guard.angle<-.7&&guard.hand.y<guard.offHand.y);
  assert(wind.hand.x<-85&&wind.angle<-2.6&&wind.offHand.x>0);
  assert(cut.hand.x>85&&Math.abs(cut.angle)<.12&&cut.trail>.95);
  assert(pose(move.impact+.08).angle>cut.angle);
  for(let i=0;i<=100;i++){
   const a=pose(move.duration*i/100);
   for(const [j,k] of [[a.shoulder,a.elbow],[a.elbow,a.hand],
    [a.offShoulder,a.offElbow],[a.offElbow,a.offHand]]){
    assert(distance(j,k)>10&&distance(j,k)<68);
   }
  }
 }
});

test('feet stay planted through the weight transfer and blade follows lane offset',()=>{
 for(const actor of [{hero:'jinx'},{hero:'snake'},{sprite:3,boss:true},{sprite:31,dojoGuard:true}]){
  const pose=(time,offset=0)=>fieldPose({...actor,dojoStance:true,run:1,
   melee:{...slash,time,contact:{offset,distance:160}}});
  const boots=p=>p.legs.map(l=>l.ankle);
  const back=pose(.21),strike=pose(slash.impact);
  assert(strike.hip.x>back.hip.x+35);
  for(let i=0;i<=60;i++)assert.deepEqual(boots(pose(i/60*slash.duration)),boots(back));
  assert(pose(slash.impact,-22).angle<0&&pose(slash.impact,22).angle>0);
 }
});

test('guard covers the gap between swords without hiding a shot or another move',()=>{
 const a={hero:'jinx',hp:100};
 assert(startMelee(a,'sword'));
 tickMelee(a,slash.duration,[]);
 assert(!a.melee&&bladeGuard(a));
 for(const key of ['mounted','muzzleTime','recoilTime','flipTime','death','specialTime','run']){
  assert(!bladeGuard({...a,[key]:1}));
 }
 tickMelee(a,slash.cooldown,[]);
 assert(!bladeGuard(a));
 assert(startMelee(a,'star'));
 tickMelee(a,MELEE.star.duration,[]);
 assert(!bladeGuard(a));
});

test('blade dash keeps the direction of the windup when targeting flips',()=>{
 const a={hero:'snake',x:600,hp:100,dir:1};
 const s={worldWidth:1800,enemies:[],loadouts:{snake:{specialUses:0,specialCooldown:0}}};
 assert(activateSpecial(s,a));
 a.dir=-1;
 advanceSpecial(s,a,contact.snake,{effect(){}});
 assert.equal(a.dashFacing,1);
 assert.equal(a.x,900);
});
