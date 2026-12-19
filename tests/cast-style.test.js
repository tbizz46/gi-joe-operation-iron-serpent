import test from 'node:test';
import assert from 'node:assert/strict';
import {shadeFigure} from '../src/ink.js';
import {advanceMotion} from '../src/motion-state.js';
import {fieldPose} from '../src/field-motion.js';
import {ROSTER} from '../src/roster.js';
import {cobraJoints} from '../src/cobra-rig.js';

test('ink follows the silhouette without filling transparent pixels or changing alpha',()=>{
 const data=new Uint8ClampedArray(7*7*4);
 for(let i=0;i<49;i++)data.set([79,79,79,i%7===0?0:i%7===1?125:255],i*4);
 const alpha=data.filter((_,i)=>i%4===3);
 shadeFigure(data,7,7);
 assert.deepEqual(data.filter((_,i)=>i%4===3),alpha);
 assert.deepEqual([...data.slice(0,4)],[79,79,79,0]);
 assert(data[4]<20);
 assert(data[16]>data[4]+50&&data[18]>data[16]);
});

test('cel ramps group nearby values while preserving uniform colors and highlight contrast',()=>{
 function color(r,g=r,b=r){
  const data=new Uint8ClampedArray([r,g,b,255]);
  shadeFigure(data,1,1);
  return data;
 }
 assert(color(98)[0]-color(76)[0]<8);
 assert(color(118)[0]-color(98)[0]>30);
 const red=color(200,50,50),blue=color(50,50,200);
 assert(red[0]>red[2]+85&&blue[2]>blue[0]+85);
});

test('both factions shift weight and breathe without sliding or lifting their boots',()=>{
 const cast=[...ROSTER.map(({id})=>({hero:id})),...Object.keys(cobraJoints).map(id=>id==='dojo'?{dojoStance:true}:{sprite:Number(id)})];
 for(const a of cast){
  Object.assign(a,{x:0,y:650});
  advanceMotion(a,0,0);
  const start=fieldPose(a);
  advanceMotion(a,0,.75);
  const shift=fieldPose(a);
  assert(shift.hip.x>start.hip.x+4);
  assert(shift.lean>start.lean);
  assert.notEqual(shift.legs[0].knee.x,start.legs[0].knee.x);
  assert.deepEqual(shift.legs.map(l=>l.ankle),start.legs.map(l=>l.ankle));
  advanceMotion(a,0,0);
  assert.deepEqual(fieldPose(a),shift);
  advanceMotion(a,0,11.25);
  assert.deepEqual(fieldPose(a),start);
 }
});

test('a running stop compresses the knees once and settles without moving the planted feet',()=>{
 const a={x:44,y:650,dir:1};
 for(let i=0;i<20;i++)advanceMotion(a,5,1/60);
 for(let i=0;i<9;i++)advanceMotion(a,0,1/60);
 const stop=fieldPose(a);
 assert.equal(a.run,0);
 assert(stop.hip.y>fieldPose({...a,motion:{...a.motion,braking:0}}).hip.y+6);
 for(let i=0;i<10;i++)advanceMotion(a,0,1/60);
 assert.equal(a.motion.braking,0);
 assert.deepEqual(fieldPose(a).legs.map(l=>l.ankle),stop.legs.map(l=>l.ankle));
});
