import {createEncounter,updateGroundSiege} from '../src/air-combat.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {depthScale,projectPoint,projectGround,unprojectX,depthOrder,viewBounds} from '../src/depth.js';
import {advanceProjectile} from '../src/projectiles.js';
import {createGunshot,registerHit,hitPose,tickCombatPose,newComicImpact} from '../src/combat-feedback.js';
import {bulletHits} from '../src/combat-math.js';
import {activateSpecial,advanceSpecial,contact,updateBossSpecial} from '../src/specials.js';
import {canCollectDrop,createDrop,newLoadout} from '../src/arsenal.js';
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('changing lanes only moves the actor vertically',()=>{for(const x of [300,1100]){
 const points=[500,650,745].map(g=>projectPoint(x,g,g));
 assert(points.every(p=>p.x===x&&p.scale===1));
 assert(points[0].y<points[1].y&&points[1].y<points[2].y);
}});
test('jumping raises the drawing without changing its lane, size or horizontal projection',()=>{for(const ground of [500,650,745]){const feet=projectPoint(600,ground,ground),jump=projectPoint(600,ground-180,ground);assert.equal(feet.x,jump.x);assert.equal(feet.scale,jump.scale);close(feet.y-jump.y,180*depthScale(ground));assert.equal(feet.y,projectGround(ground));}});
for(const [from,to] of [[745,500],[500,745]])test(`shots stay in lane ${from} and miss lane ${to}`,()=>{
 for(const kind of ['rifle','heavy','minigun','launcher']){
  const actor={x:300,y:from,ground:from,dir:1},target={x:1000,y:to,ground:to};
  const b=createGunshot(actor,{kind,damage:14});
  const duration=(target.x-b.x)/b.vx;
  actor.ground=to;actor.y=to;actor.dir=-1;
  for(let i=0;i<60;i++)advanceProjectile(b,duration/60);
  close(b.x,target.x);assert.equal(b.lane,from);assert.equal(b.y,from-104);
  assert(!bulletHits(target,b));assert(bulletHits({...target,y:from,ground:from},b));
 }
});
test('pickup size and pickup reach share the world lane, including airborne rejection',()=>{for(const ground of [500,650,745]){const d=createDrop({x:500,ground},1),a={x:510,y:ground,ground};assert(canCollectDrop(a,d));assert(!canCollectDrop({...a,y:ground-60},d));assert(!canCollectDrop({...a,ground:ground+80},d));const point=projectPoint(d.x,d.ground,d.ground);assert.equal(point.scale,depthScale(a.ground));}assert(!canCollectDrop({x:500,y:745,ground:745},createDrop({x:500,ground:500},1)));});
test('rear bullets and pickups draw behind nearer characters, with hit lettering over its target',()=>{const layers=[{id:'front actor',lane:745,order:2},{id:'rear bullet',lane:500,order:3},{id:'pickup',lane:650,order:1},{id:'POW',lane:745,order:5}];assert.deepEqual(depthOrder(layers).map(x=>x.id),['rear bullet','pickup','front actor','POW']);});
test('a hit triggers visible recoil away from the shot, a flash, and a persistent POW starburst',()=>{const e={ground:500};registerHit(e,-1);assert(hitPose(e).flash);tickCombatPose(e,.1);assert(hitPose(e).x< -10);assert(hitPose(e).y<0);const pow=newComicImpact(500,400,'hit',1,500);assert.equal(pow.word,'POW!');assert.equal(pow.ground,500);assert(pow.life>=.6);assert.equal(projectPoint(pow.x,pow.y,pow.ground).scale,depthScale(e.ground));tickCombatPose(e,.5);assert.deepEqual(hitPose(e),{x:0,y:0,flash:false});});

test('the visible battlefield edges remain on screen at every depth and camera position',()=>{for(const ground of [500,650,745])for(const camera of [0,1800]){const bounds=viewBounds(ground,camera,1440,110);close(projectPoint(bounds.left,ground,ground,camera).x,110);close(projectPoint(bounds.right,ground,ground,camera).x,1330);}});

test('the airfield pass launches horizontal shots independently of the player lane',()=>{
 const runs=[500,745].map(ground=>{
  const e=createEncounter(),p={x:2750,y:ground,ground,damage:0,invulnerable:true};
  e.groundGun=e.groundMissile=0;updateGroundSiege(e,p,1/60);
  assert.equal(e.projectiles.length,2);
  const shots=e.projectiles.map(b=>({...b}));
  for(let i=0;i<30;i++)updateGroundSiege(e,p,1/60);
  e.projectiles.forEach((b,i)=>{
   assert(b.x<shots[i].x);assert.equal(b.lane,shots[i].lane);assert.equal(b.y,shots[i].y);
  });
  return e.projectiles;
 });
 assert.deepEqual(runs[0],runs[1]);
});
test('defeated entering enemies leave loot inside the reachable view at every depth',()=>{for(const ground of [500,650,745])for(const camera of [0,1800])for(const enemyX of [-900,5500]){const d=createDrop({x:enemyX,ground},1,{camera,worldWidth:4200}),point=projectPoint(d.x,d.y,d.ground,camera);assert(d.x>=100&&d.x<=4100);assert(point.x>=99.999&&point.x<=1340.001);assert(canCollectDrop({x:d.x,y:ground,ground},d));}});

test('special projectiles detach from the animation and remain in the firing lane after turning',()=>{
 for(const hero of ['ladyjaye','scarlett'])for(const dir of [1,-1]){
  const s={hero,dir,hp:100,x:700,ground:650,y:650,loadouts:{[hero]:newLoadout()},enemies:[],shots:[]};
  assert(activateSpecial(s,s,{}));
  advanceSpecial(s,s,contact[hero],{effect:()=>{}});
  const [b]=s.shots;
  assert(b.vx*dir>0);
  const {x,y,lane}=b;
  s.dir=-dir;s.y=s.ground=500;s.x=220;
  for(let n=0;n<12;n++)advanceProjectile(b,1/60);
  close(b.x,x+b.vx*.2);assert.equal(b.y,y);assert.equal(b.lane,lane);
  assert(bulletHits({x:b.x,ground:650,y:650},b));
  assert(!bulletHits({x:b.x,ground:500,y:500},b));
 }
});

test('parallel boss volleys are independent of the target lane and move horizontally',()=>{
 for(const power of ['tomax','zartan','baroness','serpentor','chariot']){
  const volleys=[500,745].map(ground=>{
   const e={boss:true,power,x:1000,y:650,ground:650,hp:700,max:1000,warning:{life:0,x:300,lane:ground}};
   const s={x:300,y:ground,ground,shots:[],charges:[],enemies:[e]};
   updateBossSpecial(e,s,.1,{shot:(x,y,dir,enemy,damage,lane)=>s.shots.push({x,y,lane,vx:dir*470,life:2})});
   assert(s.shots.length>0);
   assert.equal(new Set(s.shots.map(b=>b.lane)).size,s.shots.length);
   for(const b of s.shots){
    const {x,y,lane}=b;
    for(let n=0;n<10;n++)advanceProjectile(b,1/60);
    assert(b.x<x);assert.equal(b.lane,lane);assert.equal(b.y,y);
   }
   return s.shots;
  });
  assert.deepEqual(volleys[0],volleys[1]);
 }
});
