import test from 'node:test';
import assert from 'node:assert/strict';
import {dojoContact,dojoGap,GUARD_GAP,lineUpDojo,separateDojo} from '../src/dojo-contact.js';
import {createEnemies} from '../src/campaign.js';
import {DOJO} from '../src/ninja.js';
import {startMelee,tickMelee,MELEE} from '../src/close-combat.js';
import {fieldPose} from '../src/field-motion.js';
import {updateEnemyMotion} from '../src/enemy-motion.js';
import {tickSolo,useSoloMove} from '../src/solo.js';

const joe=(hero,x=560)=>({hero,x,ground:650,y:650,dir:1,hp:125});
function arena(){
 const s={...joe('jinx'),stage:DOJO,worldWidth:1440,squad:[joe('snake'),joe('sarge')],enemies:createEnemies(DOJO)};
 lineUpDojo(s);
 return s;
}
function verify(group){
 for(const [i,a] of group.entries()){
  assert(a.x>=100-1e-6&&a.x<=1340+1e-6);
  for(const b of group.slice(i+1))assert(Math.abs(a.x-b.x)+1e-6>=dojoGap(a,b));
 }
}

test('dojo formation and returning reinforcements have room on both sides even at a wall',()=>{
 for(const x of [100,560,1340]){
  const s=arena(),group=[s,...s.squad,...s.enemies];
  verify(group.filter(a=>!a.reserve));
  for(const a of group)Object.assign(a,{x,y:650,ground:650,reserve:false});
  separateDojo(s);
  verify(group);
  const placed=group.map(a=>a.x);
  separateDojo(s);
  assert.deepEqual(group.map(a=>a.x),placed);
 }
});

test('a crowded dojo allows passing behind another lane, reserves the landing, and ignores inactive bodies',()=>{
 const s=arena(),[shadow,...guards]=s.enemies;
 for(const a of s.squad)a.hp=0;
 guards[0].smokeTime=1;guards[1].hidden=true;
 for(const a of [shadow,...guards,...s.squad])Object.assign(a,{x:s.x,y:650,ground:650});
 shadow.y=520;
 separateDojo(s);
 assert.equal(shadow.x-s.x,GUARD_GAP);
 for(const a of [...guards,...s.squad])assert.equal(a.x,s.x);
 shadow.x=s.x;shadow.y=shadow.ground=500;
 separateDojo(s);
 assert.equal(shadow.x,s.x);
});

test('a dojo blow commits to one facing, hits one visible guard at extension, and misses high flips',()=>{
 for(const dir of [-1,1])for(const kind of ['punch','kick']){
  const player={...joe('duke'),dir},target=joe('opponent',player.x+dir*GUARD_GAP);
  assert.equal(dojoContact(player,{...target,y:560},kind),null);
  assert.equal(dojoContact(player,{...target,x:player.x-dir*GUARD_GAP},kind),null);
  assert.equal(dojoContact(player,{...target,y:700,ground:700},kind),null);
  let count=0;
  const advance=dt=>tickMelee(player,dt,[target,{...target}],{dojo:true,hit:()=>count++});
  startMelee(player,kind);
  advance(MELEE[kind].impact-.01);
  assert.equal(count,0);
  player.dir=-dir;
  advance(.011);
  assert.equal(count,1);
  assert.equal(player.dir,dir);
  assert.equal(player.melee.contact.distance,GUARD_GAP);
  advance(.1);
  assert.equal(count,1);
 }
});

test('a ninja holds position during a committed punch, then resumes acrobatics',()=>{
 const s=arena(),boss=s.enemies[0];
 boss.jumpTimer=0;
 startMelee(boss,'punch',{enemy:true});
 const x=boss.x;
 updateEnemyMotion(boss,s,.1,1440);
 assert.equal(boss.x,x);assert.equal(boss.air,0);
 tickMelee(boss,.5,[],{dojo:true});
 updateEnemyMotion(boss,s,.05,1440);
 assert(boss.flipTime>0);
});

test('a hit rocks the torso away, bends both knees and settles over the same feet',()=>{
 for(const dir of [-1,1]){
  const a={dojoStance:true,dir,hitDirection:-dir};
  const rest=fieldPose(a),snap=fieldPose({...a,hitPhase:.23}),bend=fieldPose({...a,hitPhase:.5});
  assert(snap.angle<rest.angle-.2&&snap.hip.x<rest.hip.x-8);
  assert(bend.hip.y>rest.hip.y+10);
  assert.deepEqual(bend.legs.map(l=>l.ankle),rest.legs.map(l=>l.ankle));
  assert.deepEqual(fieldPose({...a,hitPhase:1}),rest);
 }
});

test('solo combos and rush rolls still reach a ninja at the dojo guard distance',()=>{
 for(const index of [0,2]){
  const s=arena();
  Object.assign(s,{solo:true,squad:[],soloCooldowns:[0,0,0],shield:0});
  const e=s.enemies[0];s.enemies=[e];e.x=s.x+GUARD_GAP;
  assert(useSoloMove(s,index));
  let hits=0;
  for(let frame=0;frame<145;frame++){
   tickSolo(s,1/60,()=>hits++,()=>{});
   assert.equal(e.x-s.x,GUARD_GAP);
  }
  assert.equal(hits,index===0?1:4);
 }
});
