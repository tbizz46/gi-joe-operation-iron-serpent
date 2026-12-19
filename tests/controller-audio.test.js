import test from 'node:test';
import assert from 'node:assert/strict';
import {readPad,readDirection} from '../src/controller.js';
import {position} from '../src/destruction-audio.js';
import {ignite,advanceBlasts} from '../src/destruction.js';

test('standard gamepads filter stick drift and preserve diagonal movements and simultaneous triggers',()=>{
 const buttons=Array.from({length:17},()=>({pressed:false,value:0}));
 assert.equal(readPad({axes:[.17,-.21,.28,0],buttons}).size,0);
 buttons[6].value=.7;buttons[7].pressed=true;
 const input=readPad({axes:[-.75,.8,0,0],buttons});
 assert.deepEqual(input,new Set(['a','s','c','j']));
});
test('D-pad menu directions and special actions match the field manual',()=>{
 const buttons=Array(16).fill(null);
 for(const [i,dir,key] of [[12,'up','q'],[13,'down','x'],[14,'left','r'],[15,'right','t']]){
  const input=readPad({axes:[],buttons:buttons.map((_,j)=>({pressed:j===i}))});
  assert.equal(readDirection(input),dir);
  assert(input.has(key));
 }
});
test('stereo effect follows the wreck across the viewport and falls off in the distance',()=>{
 assert.deepEqual(position(720),{pan:0,gain:1});
 assert(position(0).pan<0&&position(1440).pan>0);
 assert(position(3000).gain<position(1440).gain);
 assert.equal(position(-5000).pan,-1);
});
test('debris sounds start on contact, with a lower velocity per bounce and silence at rest',()=>{
 const s={},events=[];
 const b=ignite(s,900,560,620,17,{type:'stinger',dir:-1,width:290});
 const sound=(x,part,speed)=>events.push({x,part,speed});
 advanceBlasts(s,1/60,sound);
 assert.equal(events.length,0);
 for(let i=0;i<300;i++)advanceBlasts(s,1/60,sound);
 for(const p of b.parts){
  const hits=events.filter(e=>e.part===p);
  assert(hits.length>=1);
  assert(hits.every((e,i)=>i===0||e.speed<hits[i-1].speed));
 }
 const count=events.length;
 for(let i=0;i<90;i++)advanceBlasts(s,1/60,sound);
 assert.equal(events.length,count);
});
test('aircraft add one hull impact at the crash site',()=>{
 const s={},contacts=[];
 const b=ignite(s,1000,380,600,18,{type:'rattler',travel:-1,width:460,height:180});
 for(let i=0;i<200;i++)advanceBlasts(s,1/60,(x,p,speed)=>{if(!p)contacts.push({x,speed});});
 assert.equal(contacts.length,1);
 assert.equal(contacts[0].x,b.hull.x);
 assert(contacts[0].speed>0);
});
