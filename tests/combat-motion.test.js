import test from 'node:test';
import assert from 'node:assert/strict';
import {shakeScreen,advanceShake,cameraKick} from '../src/screen-shake.js';
import {createEncounter,updateAirBattle} from '../src/air-combat.js';
import {registerShot,tickCombatPose} from '../src/combat-feedback.js';
import {recoilPose} from '../src/recoil.js';
import {fieldPose} from '../src/field-motion.js';
import {updateBossSpecial} from '../src/specials.js';
import {createEnemies,CAMPAIGN_ORDER} from '../src/campaign.js';

test('matching weapons produce the same shoulder and knee impulse for every Joe and enemy build',()=>{
 const sprites=new Set(CAMPAIGN_ORDER.flatMap(createEnemies).filter(a=>!a.vehicle&&!a.glider).map(a=>a.sprite));
 for(const kind of ['rifle','heavy','launcher']){
  for(const sprite of sprites){
   const joe={hero:'duke',dir:1},cobra={sprite,dir:-1};
   for(const a of [joe,cobra])registerShot(a,kind);
   for(const dt of [.016,.017,.033,.05,.15]){
    for(const a of [joe,cobra])tickCombatPose(a,dt);
    assert.deepEqual(recoilPose(cobra),recoilPose(joe));
    assert.deepEqual(fieldPose(cobra),fieldPose(joe));
    if(dt===.017)assert(recoilPose(cobra).kick>1);
   }
  }
 }
});
test('Major Bludd and Destro kick back on launch, before their charges explode',()=>{
 for(const power of ['bludd','destro']){
  const e={boss:true,power,x:900,hp:500,warning:{x:350,lane:600,life:.01}};
  const s={x:350,charges:[]};
  updateBossSpecial(e,s,1/60,{});
  assert.equal(s.charges.length,3);
  tickCombatPose(e,1/60);
  assert.equal(e.firingWeapon,'launcher');
  assert(recoilPose(e).kick>1);
 }
});
test('blast moves both axes, covers the view, decays and respects reduced motion',()=>{
 const s={camera:125,x:900};
 const still=cameraKick(null);
 shakeScreen(s,16);
 assert.deepEqual(cameraKick(s.shock,true),still);
 let left=false,right=false,up=false,down=false;
 for(let frame=0;frame<60;frame++){
  const {x,y,zoom}=cameraKick(s.shock);
  assert(Math.abs(x)<=720*(zoom-1)&&Math.abs(y)<=400*(zoom-1));
  left||=x< -2;right||=x>2;up||=y< -2;down||=y>2;
  advanceShake(s,1/60);
 }
 assert(left&&right&&up&&down);
 assert.deepEqual(cameraKick(s.shock),still);
 assert.deepEqual(s,{camera:125,x:900,shock:null});
});
test('simultaneous blasts are bounded and small hits cannot cancel a large blast',()=>{
 const s={};
 for(let i=0;i<50;i++)shakeScreen(s,18);
 advanceShake(s,.03);
 const first={...s.shock};
 shakeScreen(s,1.5);
 assert.deepEqual(s.shock,first);
 shakeScreen(s,100);
 assert.equal(s.shock.clock,first.clock);
 assert.equal(s.shock.strength,18);
 advanceShake(s,.5);
 assert.equal(s.shock,null);
});
test('aircraft gunfire pulses, and intercepted missiles emit blast events',()=>{
 const enc=createEncounter({airborne:true});
 enc.rattler.gunTimer=0;
 enc.projectiles.push({kind:'missile',team:'enemy',x:600,y:450,lane:650,vx:-300,life:1});
 updateAirBattle(enc,new Set(),1/60,{fire:true,flares:true});
 updateAirBattle(enc,new Set(),1/60);
 assert(recoilPose(enc.rattler).kick>1&&recoilPose(enc.craft).kick>1);
 assert(enc.events.some(e=>e.type==='explosion'&&e.size>=40));
});
