import test from 'node:test';
import assert from 'node:assert/strict';
import {movePlayer} from '../src/movement.js';
import {faceEnemy} from '../src/targeting.js';
import {MELEE,dojoAttack,startMelee,tickMelee} from '../src/close-combat.js';
import {advanceStar,releaseStar} from '../src/dojo-weapons.js';
import {updateEnemyMotion} from '../src/enemy-motion.js';
import {createEnemies} from '../src/campaign.js';
import {DOJO} from '../src/ninja.js';

const fighter=(x=600)=>({stage:DOJO,x,dir:1,y:650,ground:650,hp:125,vy:0});
test('steering and arrow jumps commit to the launch direction until landing',()=>{
 const mouse=new Set();mouse.steering={dx:-.8,dy:-.6};
 for(const keys of [mouse,new Set(['ArrowUp','ArrowLeft'])]){
  const a=fighter();
  movePlayer(a,keys,1/60,{jump:true});
  assert(a.flipTime>0);
  for(let i=0;i<24;i++){
   movePlayer(a,new Set(['ArrowRight']),1/60);
   faceEnemy(a,[fighter(1100)]);
   assert.equal(a.dir,-1);
  }
  assert(a.x<500&&a.ground<600&&a.air>100);
  for(let i=0;i<28;i++)movePlayer(a,new Set(),1/60);
  assert.equal(a.flipTime,0);
  assert.equal(a.y,a.ground);
  faceEnemy(a,[fighter(1100)]);
  assert.equal(a.dir,1);
 }
 const a=fighter();
 movePlayer(a,new Set(),1/60,{jump:true});
 assert(a.air>0&&!a.flipTime);
});

test('swords reach past fists and register a single hit on the swing',()=>{
 const a=fighter(),target=fighter(775);
 const hits=[];
 const tick=dt=>tickMelee(a,dt,[target],{dojo:true,hit:(e,d)=>hits.push(d)});
 assert(startMelee(a,'sword'));
 tick(MELEE.sword.impact-.01);
 assert.deepEqual(hits,[]);
 tick(.02);tick(.1);
 assert.deepEqual(hits,[MELEE.sword.damage]);
 assert(!startMelee(a,'star'));
});

test('stars fly straight, miss evasions and strike the nearest opponent in either direction',()=>{
 for(const dir of [-1,1]){
  const a={...fighter(),dir},enemy=dir<0;
  const stars=[];
  assert(startMelee(a,'star',{enemy}));
  const tick=dt=>tickMelee(a,dt,[],{dojo:true,launch:(...args)=>stars.push(releaseStar(...args))});
  tick(.2);assert.equal(stars.length,0);tick(.1);tick(.5);
  assert.equal(stars.length,1);
  const star=stars[0],speed=star.vx;
  const evading=[{smokeTime:1},{y:505},{ground:705},{duck:true},{rollTime:.3},{reserve:true}];
  assert(advanceStar(star,.25,evading.map(v=>({...fighter(a.x+dir*160),...v})),1440,assert.fail));
  assert.equal(star.y,543);assert.equal(star.vx,speed);assert.equal(star.lane,650);
  const first=fighter(a.x+dir*345);
  assert(!advanceStar(star,.55,[fighter(a.x+dir*420),first],1440,e=>assert.equal(e,first)));
  assert.equal(a.meleeCounts.hits,1);
 }
});

test('dojo allies and ninjas can use both weapons without cancelling a scheduled flip',()=>{
 for(const enemy of [false,true]){
  const a=fighter();assert(dojoAttack(a,fighter(1010),enemy));
  assert.equal(a.melee.kind,'star');assert.equal(a.melee.enemy,enemy);
  tickMelee(a,1.2,[],{dojo:true});
  assert(!dojoAttack(a,fighter(1010),enemy));
  assert(dojoAttack(a,fighter(751),enemy));assert.equal(a.melee.kind,'sword');
 }
 const boss=createEnemies(DOJO)[0],player=fighter(boss.x-168);
 boss.dir=-1;boss.jumpTimer=.5;
 assert(dojoAttack(boss,player,true));
 for(let i=0;i<50;i++){
  updateEnemyMotion(boss,player,1/60,1440);
  tickMelee(boss,1/60,[player],{dojo:true});
 }
 assert(boss.flipTime>0);
});
