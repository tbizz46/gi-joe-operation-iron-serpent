import test from 'node:test';
import assert from 'node:assert/strict';
import {canvasPoint,steerTo,travelInput} from '../src/steering.js';
import {fieldPose} from '../src/field-motion.js';
import {movePlayer,moveSquad} from '../src/movement.js';
import {DOJO} from '../src/ninja.js';
import {settleFighter} from '../src/enemy-motion.js';
import {MELEE} from '../src/close-combat.js';

test('mouse steering accounts for CSS scale, camera travel, jumping, and a neutral area',()=>{
 const canvas={width:1440,height:800,getBoundingClientRect:()=>({left:100,top:50,width:720,height:400})};
 const centre=canvasPoint({clientX:400,clientY:330},canvas);
 assert.deepEqual(centre,{x:600,y:560});
 const s={camera:320,x:920,ground:650,y:595};
 assert.deepEqual(steerTo(s,centre),{dx:0,dy:0});
 assert.deepEqual(steerTo(s,{x:610,y:570}),{dx:0,dy:0});
 assert.deepEqual(steerTo(s,{x:900,y:560}),{dx:1,dy:0});
 const diagonal=steerTo(s,{x:330,y:402});
 assert(diagonal.dx<0&&diagonal.dy<0);
 assert(Math.abs(Math.hypot(diagonal.dx,diagonal.dy)-1)<1e-6);
 s.ground=500;
 assert.deepEqual(steerTo(s,{x:100,y:80}),{dx:-1,dy:0});
});

test('arrows and controller take precedence over the cursor, including steering the Tomahawk',()=>{
 const s={encounter:{phase:'flight',craft:{x:320,y:400,lane:650}}};
 const keys=new Set();
 keys.steering=steerTo(s,{x:320,y:550});
 assert.deepEqual(travelInput(keys),{dx:0,dy:1});
 keys.add('ArrowLeft');
 assert.deepEqual(travelInput(keys),{dx:-1,dy:0});
 keys.clear();keys.add('w');
 assert.deepEqual(travelInput(keys),{dx:0,dy:-1});
});

test('grounded dojo strides always have a supporting boot and intentional jumps lift both',()=>{
 for(let i=0;i<100;i++){
  const a={dojoStance:true,run:1,motion:{phase:i/100,along:1,pace:1}};
  assert.equal(Math.max(...fieldPose(a).legs.map(l=>l.ankle.y)),-18);
  assert(fieldPose({...a,air:80}).legs.every(l=>l.ankle.y< -18));
 }
});

test('dojo impact never moves the supporting foot, including mirrored stances',()=>{
 for(const kind of ['kick','punch'])for(const switchLead of [false,true]){
  const a={dojoStance:true,run:1,motion:{switchLead,phase:.83},melee:{kind,...MELEE[kind]}};
  const rear=switchLead?0:1;
  for(let i=0;i<=40;i++){
   a.melee.time=a.melee.duration*i/40;
   const legs=fieldPose(a).legs;
   assert.deepEqual(legs[rear].ankle,{x:-67,y:-18});
   if(kind==='punch')assert.equal(legs[1-rear].ankle.y,-18);
  }
  if(kind==='kick'){
   a.melee.time=a.melee.impact;
   assert(fieldPose(a).legs[1-rear].ankle.y<-100);
  }
 }
});

test('the leader and partners finish their dojo strike before running, jumping or rolling',()=>{
 const s={stage:DOJO,ground:620,y:620,x:700,vy:0,melee:{kind:'kick'},rollCooldown:0};
 const mate={...s,x:230,rollDelay:0,jumpDelay:0};
 s.squad=[mate];
 for(let i=0;i<20;i++){
  movePlayer(s,new Set(['d','w']),1/60,{roll:true,jump:true});
  moveSquad(s,1/60);
 }
 assert.equal(s.x,700);assert.equal(mate.x,230);
 for(const a of [s,mate])assert.equal(a.y,620);
});

test('an airborne ninja lands even when all targets vanish into smoke',()=>{
 const ninja={x:350,y:510,ground:650,vy:-20,flipTime:.48,air:140};
 for(let i=0;i<60;i++)settleFighter(ninja,1/60);
 assert.equal(ninja.y,650);assert.equal(ninja.x,350);
 assert.equal(ninja.air,0);assert.equal(ninja.flipTime,0);
});
