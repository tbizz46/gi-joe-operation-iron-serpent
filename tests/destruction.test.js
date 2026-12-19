import test from 'node:test';
import assert from 'node:assert/strict';
import {ignite,advanceBlasts} from '../src/destruction.js';
import {createEncounter,updateAirBattle} from '../src/air-combat.js';
const tick=(state,frames)=>{for(let i=0;i<frames;i++)advanceBlasts(state,1/60);};
const wreck=s=>ignite(s,800,555,620,17,{type:'stinger',dir:-1,width:290});

test('destruction ejects bodywork and wheels on both sides without moving the wreck or changing combat',()=>{
 const s={hp:120,score:130,shots:[],camera:0};
 const b=wreck(s);
 assert.equal(b.parts.length,16);
 assert.equal(b.parts.filter(p=>p.tire).length,1);
 assert(b.parts.some(p=>p.vx<0)&&b.parts.some(p=>p.vx>0));
 const before=b.parts.map(p=>p.angle);
 tick(s,12);
 assert(b.parts.every((p,i)=>p.angle!==before[i]&&p.alt>0));
 s.camera=700;
 tick(s,260);
 assert.equal(b.hull.x,800);
 assert(b.parts.every(p=>p.resting&&p.alt===0&&p.bounces>0));
 assert(b.parts.every(p=>Number.isFinite(p.x)&&p.ground>=500&&p.ground<=745));
 assert.deepEqual([s.hp,s.score,s.shots],[120,130,[]]);
 tick(s,200);
 assert.equal(s.blasts.length,0);
});
test('airborne hulls fall along their travel direction, then stay at their impact point',()=>{
 const s={};
 const b=ignite(s,1130,320,630,18,{type:'rattler',dir:1,travel:-1,width:460,height:255});
 tick(s,12);assert(b.hull.alt>0&&b.hull.alt<255&&b.hull.x<1130);
 tick(s,60);assert(b.hull.landed>0);assert.equal(b.hull.alt,0);
 const impact=b.hull.x;
 tick(s,50);assert.equal(b.hull.x,impact);
});
test('grenades and rapid salvos produce transient bursts without displacing a persistent vehicle wreck',()=>{
 const s={};
 const b=wreck(s);
 for(let i=0;i<90;i++)ignite(s,i*10,620,690,11);
 assert(s.blasts.length<=16);
 assert(s.blasts.filter(event=>event!==b).every(e=>!e.parts.length&&!e.hull));
 tick(s,100);
 assert.deepEqual(s.blasts,[b]);
});
test('both air battle outcomes generate one named wreck per destroyed aircraft',()=>{
 for(const [key,type] of [['rattler','rattler'],['craft','tomahawk']]){
  const enc=createEncounter({airborne:true});
  enc[key].hp=0;
  for(let n=0;n<90;n++)updateAirBattle(enc,new Set(),1/60);
  assert.deepEqual(enc.events.filter(e=>e.wreck).map(e=>e.wreck),[type]);
 }
});
