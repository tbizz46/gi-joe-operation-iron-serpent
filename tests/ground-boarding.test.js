import test from 'node:test';
import assert from 'node:assert/strict';
import {mountPose,mounts} from '../src/mount-motion.js';
import {assignVehicles,boardConvoy,updateConvoyBoarding} from '../src/ground-vehicles.js';
import {exchangeLeader} from '../src/squad-life.js';
import {motorPool} from '../src/vehicle-scale.js';

function crew(stage=7,ids=['duke','scarlett','snake']){
 const [s,...squad]=ids.map((hero,i)=>({hero,x:560-i*100,ground:650,y:650,hp:125,air:0}));
 Object.assign(s,{stage,squad,loadouts:Object.fromEntries(ids.map(id=>[id,{}]))});
 assignVehicles(s);
 return s;
}

test('the motorcycle boot clears the saddle before passing behind it, then lands by the peg',()=>{
 const plant=mountPose('ram',.26),swing=mountPose('ram',.52),cross=mountPose('ram',.69);
 assert(plant.near.ankle.y>=-16);
 assert(swing.far.ankle.x<swing.hip.x-65&&swing.far.ankle.y<-130);
 assert(!swing.farInside&&cross.farInside);
 assert(cross.far.ankle.y<-120&&cross.near.ankle.y>-28);
 assert(mountPose('ram',1).near.ankle.y<-50);
});

test('the jeep door opens before the first step and shuts after the second boot enters',()=>{
 assert.equal(mountPose('vamp',0).door,0);
 const step=mountPose('vamp',.29),enter=mountPose('vamp',.6);
 assert.equal(step.door,1);
 assert(step.far.ankle.y<step.near.ankle.y-50);
 assert(enter.farInside&&!enter.nearInside);
 assert.equal(mountPose('vamp',1).door,0);
 const over=mountPose('awe',.67);
 assert(over.near.ankle.y<-115&&over.farInside&&!over.nearInside);
});

test('the tank climb uses the track and fender before dropping through the turret',()=>{
 const track=mountPose('mobat',.19),hull=mountPose('mobat',.4);
 assert.equal(track.far.ankle.y,hull.far.ankle.y);
 assert(hull.near.ankle.y<track.far.ankle.y-45);
 const top=mountPose('mobat',.69),seat=mountPose('mobat',1);
 assert(top.hip.y<seat.hip.y-70);
 assert(!top.farInside&&seat.farInside&&seat.nearInside);
});

test('the knee and boot paths stay continuous through each side change',()=>{
 for(const type of Object.keys(mounts)){
  let last=mountPose(type,0);
  for(let i=1;i<=200;i++){
   const next=mountPose(type,i/200);
   for(const side of ['far','near'])for(const joint of ['knee','ankle']){
    const a=last[side][joint],b=next[side][joint];
    assert(Math.hypot(a.x-b.x,a.y-b.y)<10,type+' '+side+' '+joint+' at '+i);
   }
   last=next;
  }
 }
});

test('switching leaders preserves the assigned vehicles and skips fallen passengers',()=>{
 const s=crew(9);s.squad[0].dead=true;s.squad[0].hp=0;
 assert(exchangeLeader(s,2));
 assert(boardConvoy(s));
 assert(!s.convoy.entries.scarlett);
 assert.equal(s.loadouts[s.hero].vehicleType,'awe');
 assert(updateConvoyBoarding(s,s.convoy.duration));
 assert.equal(s.convoy.crewAboard,2);
 assert.equal(s.x,motorPool[2].x);
 assert.equal(s.squad[1].x,motorPool[0].x);
 assert(!s.squad[0].mounted&&!s.invulnerable);
});

test('solo and squad boarding advance with elapsed game time and release controls after seating',()=>{
 for(const ids of [['jinx'],['sarge','snake','scarlett']]){
  const s=crew(7,ids);assert(boardConvoy(s));
  assert(!boardConvoy(s));
  const c=s.convoy;
  assert(!updateConvoyBoarding(s,c.duration/2));
  assert(!s.mounted&&s.invulnerable);
  const progress=c.entries[s.hero].progress;
  assert(progress>0&&progress<1);
  updateConvoyBoarding(s,0);
  assert.equal(c.entries[s.hero].progress,progress);
  assert(updateConvoyBoarding(s,c.duration/2));
  assert.equal(c.phase,'driving');assert.equal(c.crewAboard,ids.length);
  assert.equal(c.entries,undefined);
  assert([s,...s.squad].every(a=>a.mounted&&a.vehicle));
 }
});
