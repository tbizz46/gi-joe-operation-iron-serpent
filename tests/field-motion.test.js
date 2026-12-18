import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceMotion,STRIDE} from '../src/motion-state.js';
import {fieldPose,fieldSocket} from '../src/field-motion.js';
import {sampleActor} from '../src/motion-sampler.js';
import {exchangeLeader} from '../src/squad-life.js';
import {HERO_HEIGHT} from '../src/depth.js';
import {ROLL_DURATION} from '../src/movement.js';
import {ROSTER} from '../src/roster.js';

const runner=()=>({x:500,y:650,hero:'duke',dir:1,run:1,motion:{phase:0,along:1,pace:1,crouch:0,retreat:0}});
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} != ${b}`);

test('a planted boot stays fixed in the world through the whole contact interval',()=>{
 for(const fps of [30,60,120]){
  const a=runner(),dt=1/fps;
  const boot=()=>a.x+fieldPose(a).legs[0].ankle.x*HERO_HEIGHT/240;
  const planted=boot();
  for(let frame=1;frame*310*dt<STRIDE*.38;frame++){
   a.x+=310*dt;
   advanceMotion(a,310*dt,dt);
   close(boot(),planted);
   close(fieldPose(a).legs[0].ankle.y,-18);
  }
 }
});

test('phase stays with the operative on retreat, draw reordering, stopping and leader swaps',()=>{
 const a=runner(),mate={...runner(),hero:'jinx',hp:100};
 a.squad=[mate];
 advanceMotion(a,5,1/60);
 const phase=a.motion.phase;
 advanceMotion(mate,3,1/60);
 for(let i=0;i<20;i++){
  sampleActor(14,mate);
  close(sampleActor(0,a).cycle,phase);
  advanceMotion(a,0,1/60);
 }
 assert.equal(a.run,0);
 assert(exchangeLeader(a,1));
 close(mate.motion.phase,phase);
 advanceMotion(mate,5,1/60,650,-5);
 close(mate.motion.phase,0);
});

test('jump tucks and extends, landing absorbs the impact, roll folds before it turns',()=>{
 const a=runner();
 a.vy=-400;a.y=560;
 advanceMotion(a,6,1/60);
 const up=fieldPose(a);
 a.vy=400;
 assert(up.legs[0].ankle.y<fieldPose(a).legs[0].ankle.y);
 assert.equal(a.motion.phase,0);
 a.y=650;
 advanceMotion(a,0,1/60);
 assert(a.landing>0);
 a.rollTime=ROLL_DURATION*.5;
 const roll=fieldPose(a);
 close(roll.spin,Math.PI);close(roll.tuck,1);
 assert(roll.legs.every(leg=>Math.abs(leg.ankle.x)<32));
});

test('every operative has a level barrel that moves with the torso throughout the stride',()=>{
 for(const {id} of ROSTER){
  const a=runner();
  let prev;
  for(let i=0;i<=60;i++){
   a.motion.phase=i/60;
   const tip=fieldSocket(id,a,{x:90,y:72});
   const grip=fieldSocket(id,a,{x:46,y:72});
   close(tip.rise,grip.rise);
   close(tip.reach-grip.reach,44*HERO_HEIGHT/240);
   if(prev)assert(Math.abs(prev.rise-tip.rise)<1.1);
   prev=tip;
  }
 }
});
