import test from 'node:test';
import assert from 'node:assert/strict';
import {beginDeath,tickDeath} from '../src/death-motion.js';
import {fieldPose} from '../src/field-motion.js';
import {createEncounter,beginBoarding,updateBoarding,AIRFIELD_X} from '../src/air-combat.js';
import {parkedY,sillRise,parkedWidth,widths,motorPool} from '../src/vehicle-scale.js';
import {TOW_OFFSET} from '../src/vehicle-rigs.js';
import {VEHICLES,vehicleShot} from '../src/ground-vehicles.js';
import {bulletHits} from '../src/combat-math.js';

const member=(x,ground=650)=>({x,y:ground,ground,dir:1,hp:100});
test('each survivor climbs from the runway to the painted sill before appearing in a seat',()=>{
 const e=createEncounter(),p=member(AIRFIELD_X-150),mates=[member(2730,590),member(2600,700)];
 assert(beginBoarding(e,p,mates,2080));
 assert(parkedWidth>1.8*widths.tomahawk);
 assert.equal(parkedY+131*parkedWidth/610,650);
 const steps=new Set(),crew=[p,...mates];
 for(let frame=0;frame<130&&e.phase==='boarding';frame++){
  updateBoarding(e,p,mates,1/60);
  if(p.motion?.phase>0)steps.add(p.motion.phase);
  assert.deepEqual(crew.map(a=>a.hidden),crew.map((_,i)=>i<e.crewAboard));
  for(const a of crew){
   if(a.hidden)assert(Math.abs(a.y-(650-sillRise))<.01);
   if(a.climb>1e-6)assert(a.y<650&&a.duck);
  }
 }
 assert(steps.size>10);
 assert.equal(e.phase,'launching');assert.equal(e.crewAboard,3);
 assert.equal(e.craft.x,AIRFIELD_X-2080);assert.equal(e.craft.y,parkedY);
 updateBoarding(e,p,mates,.6);
 assert(e.craft.y<parkedY&&e.pullback>0&&e.pullback<1);
 updateBoarding(e,p,mates,.8);assert.equal(e.phase,'flight');assert.equal(e.pullback,1);
});
test('solo takeoff leaves a dead teammate and its rescue marker untouched',()=>{
 const e=createEncounter(),p=member(3050),lost={...member(2890),dead:true,hp:0,rescue:{x:2890,ground:650}};
 const before=structuredClone(lost);
 beginBoarding(e,p,[lost],2050);
 for(let i=0;i<165;i++)updateBoarding(e,p,[lost],1/60);
 assert.equal(e.phase,'flight');assert.equal(e.crewAboard,1);
 assert.deepEqual(lost,before);
});
test('hit direction controls the fall in both facings, knees fold and shoulders rebound before fading',()=>{
 for(const dir of [-1,1])for(const hitDirection of [-1,1]){
  const a={...member(500),dir,hitDirection,hero:'duke'};
  beginDeath(a);const start=fieldPose(a);
  tickDeath(a,.59);const contact=fieldPose(a);
  assert.equal(Math.sign(contact.angle)*dir,hitDirection);
  assert(contact.hip.y>start.hip.y+70);
  assert(contact.legs[0].knee.y<contact.legs[0].ankle.y);
  tickDeath(a,.09);assert(fieldPose(a).hip.y<contact.hip.y);
  assert.equal(a.death.opacity,1);tickDeath(a,.95);
  assert(a.death.opacity>0&&a.death.opacity<1);assert(tickDeath(a,.5));
 }
});
test('a fall from a jump lands at the same place and time regardless of frame rate',()=>{
 const sample=fps=>{
  const a={...member(600),y:440,vy:-400};
  beginDeath(a);
  for(let i=0;i<fps*.5;i++)tickDeath(a,1/fps);
  assert(a.y<a.ground);return a.y;
 };
 assert(Math.abs(sample(30)-sample(120))<.01);
});
test('larger armor remains hittable in the same lane and tow equipment clears the rear bumper',()=>{
 assert(TOW_OFFSET>(widths.asp+widths.stinger)/2);
 assert(motorPool[1].lane<motorPool[0].lane&&motorPool[2].lane>motorPool[0].lane);
 const s={...member(500),hero:'duke',loadouts:{duke:{vehicleType:'vamp'}}};
 for(const type of ['hiss','asp','stinger']){
  const shot=vehicleShot(s,s);shot.x=920;
  const enemy={...member(920),vehicle:true,vehicleType:type};
  assert.equal(VEHICLES[type].width,widths[type]);
  assert(bulletHits(enemy,shot));assert(!bulletHits(enemy,{...shot,lane:520}));
 }
});
