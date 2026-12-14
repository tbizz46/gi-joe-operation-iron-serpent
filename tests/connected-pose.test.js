import test from 'node:test';
import assert from 'node:assert/strict';
import {aimVertex,aimPose} from '../src/target-pose.js';
test('aim bends continuously across the waist while feet stay fixed',()=>{
 for(const angle of [-.26,-.12,.12,.26])for(const x of [-60,-20,0,20,60]){
  assert.deepEqual(aimVertex(x,10,0,-79,44,angle),{x,y:10});
  const boundary=-79+44*.25,a=aimVertex(x,boundary-.00001,0,-79,44,angle),b=aimVertex(x,boundary+.00001,0,-79,44,angle);
  assert(Math.hypot(a.x-b.x,a.y-b.y)<.0001);
  for(let y=-150;y<-35;y+=.25){const a=aimVertex(x,y,0,-79,44,angle),b=aimVertex(x,y+.25,0,-79,44,angle);assert(Math.hypot(a.x-b.x,a.y-b.y)<1,'no jump or separation between adjoining skin vertices');}
 }
});
test('chest follows the shared aiming angle without a second lower-body flip',()=>{
 const actor={x:600,y:650,ground:650,aim:{x:1000,y:410,ground:500}},pose=aimPose(actor),x=15,y=-150,hip=-79;
 const p=aimVertex(x,y,0,hip,44,pose.angle,pose.turn);
 assert(Math.abs(p.x-(x*Math.cos(pose.angle)-(y-hip)*Math.sin(pose.angle))*pose.turn)<1e-8);
 assert(Math.abs(p.y-(hip+x*Math.sin(pose.angle)+(y-hip)*Math.cos(pose.angle)))<1e-8);
 assert.equal(aimPose({...actor,mounted:true}).angle,0);
});
