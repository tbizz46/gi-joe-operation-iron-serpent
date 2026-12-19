import test from 'node:test';
import assert from 'node:assert/strict';
import {CAMPAIGN_ORDER,createEnemies} from '../src/campaign.js';
import {cobraJoints} from '../src/cobra-rig.js';
import {characterHeight} from '../src/depth.js';
import {advanceMotion} from '../src/motion-state.js';
import {fieldPose,fieldSocket} from '../src/field-motion.js';
import {registerShot,tickCombatPose} from '../src/combat-feedback.js';
import {recoilPose} from '../src/recoil.js';
import {WEAPONS} from '../src/arsenal.js';
import {startMelee} from '../src/close-combat.js';

const close=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);
const boots=a=>fieldPose(a).legs.map(leg=>leg.ankle);
const enemy=()=>({sprite:5,x:600,y:650,dir:-1,hp:100,run:0});

test('every campaign foot soldier and boss has a registered stride that fits their height',()=>{
 const checked=new Set();
 for(const stage of CAMPAIGN_ORDER)for(const a of createEnemies(stage)){
  if(a.glider||a.vehicle||checked.has(a.sprite))continue;
  assert(cobraJoints[a.sprite],String(a.sprite));
  if(stage===11)assert(cobraJoints.dojo);
  checked.add(a.sprite);
  Object.assign(a,{run:1,dir:1,motion:{phase:0,pace:1,along:1,retreat:0,crouch:0}});
  const planted=()=>a.x+boots(a)[0].x*characterHeight(a)/240;
  const before=planted();
  a.x+=5;
  advanceMotion(a,5,1/60,a.ground,5);
  close(before,planted());
 }
 assert(checked.size>=18);
});

test('a flip tucks, turns once and returns to the normal landing stance',()=>{
 const a={...enemy(),air:120,flipDuration:.8};
 let previous=0;
 for(let i=0;i<=40;i++){
  a.flipTime=.8*(1-i/40);
  const pose=fieldPose(a);
  if(i===20){close(pose.spin,Math.PI);close(pose.tuck,1);}
  if(i<40)assert(pose.spin>=previous);
  if(i===39)close(pose.spin,2*Math.PI);
  previous=pose.spin;
 }
 close(fieldPose(a).tuck,0);
});

test('Cobra front kicks reach full extension on contact and recover',()=>{
 const a=enemy(),idle=boots(a);
 startMelee(a,'kick',{enemy:true});
 a.melee.time=a.melee.impact;
 assert(boots(a)[0].x>100&&boots(a)[0].y< -80);
 a.melee.time=a.melee.duration;
 assert.deepEqual(boots(a),idle);
});

test('rifles, heavy guns and miniguns pulse once per discharge and settle without sliding',()=>{
 for(const kind of ['rifle','heavy','minigun']){
  for(const a of [enemy(),{hero:'roadblock',dir:1}]){
   const base=boots(a);
   for(let n=0;n<6;n++){
    registerShot(a,kind);
    tickCombatPose(a,1/60);
    const peak=recoilPose(a);
    assert(peak.kick>.5&&peak.angle<0);
    assert.deepEqual(boots(a),base);
    tickCombatPose(a,WEAPONS[kind].interval-1/60);
    assert(recoilPose(a).kick<.15);
   }
   tickCombatPose(a,.5);
   assert.deepEqual(recoilPose(a),{kick:0,load:0,angle:0});
  }
 }
});

test('heavier fire drives the shoulders farther back and the barrel follows the hands',()=>{
 const a={hero:'duke'},tip={x:95,y:72};
 function atPeak(kind){
  registerShot(a,kind);tickCombatPose(a,1/60);
  return fieldSocket(a.hero,a,tip);
 }
 const rifle=atPeak('rifle'),heavy=atPeak('heavy');
 assert(heavy.reach<rifle.reach-2);
 assert(heavy.rise>rifle.rise);
 close(heavy.carryRise-heavy.rise,(heavy.reach-heavy.carry)*Math.tan(heavy.angle));
 a.duck=true;
 assert(Math.abs(atPeak('heavy').angle)<Math.abs(heavy.angle));
});
