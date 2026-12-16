import test from 'node:test';
import assert from 'node:assert/strict';
import {soloEnemies,useSoloMove,tickSolo} from '../src/solo.js';
import {createEnemies,MISSIONS} from '../src/campaign.js';
import {prepareEncounters,updateEncounters} from '../src/encounters.js';
import {beginOperation} from '../src/operations.js';
import {createEncounter,updateAirBattle} from '../src/air-combat.js';
import {projectPoint} from '../src/depth.js';

const player=()=>({hero:'jinx',solo:true,hp:60,shield:0,x:600,y:650,ground:650,dir:1,squad:[],soloCooldowns:[0,0],enemies:[]});
test('solo preserves every boss, reduces health and sends up to two regular attackers at once',()=>{
 for(const id of Object.keys(MISSIONS)){
  const stage=Number(id),all=createEnemies(stage),enemies=soloEnemies(all);
  const bosses=list=>list.filter(e=>e.boss).map(e=>e.name);
  assert.deepEqual(bosses(enemies),bosses(all));
  const s={...player(),stage,enemies,worldWidth:MISSIONS[id].width,camera:0,smokeClouds:[]};
  s.encounters=prepareEncounters(enemies,stage,s.worldWidth,2);
  const hp=enemies[0].hp;
  beginOperation(s,'veteran');
  assert(enemies[0].hp<hp);
  updateEncounters(s,.1);
  assert(s.encounters.active.length<=2);
 }
});
test('rush hits each foe once, skips reserves and has its own cooldown',()=>{
 const s=player(),enemy={x:650,y:650,ground:650,hp:200};
 s.enemies=[enemy,{...enemy,reserve:true}];
 assert(useSoloMove(s,0));
 const hit=(e,d)=>e.hp-=d;
 tickSolo(s,.1,hit);tickSolo(s,.5,hit);
 assert.equal(enemy.hp,35);assert.equal(s.enemies[1].hp,200);
 s.rollTime=0;
 assert(!useSoloMove(s,0));assert(useSoloMove(s,1));
 assert.equal(s.hp,105);assert.equal(s.shield,2);assert(!useSoloMove(s,1));
});
test('solo driving uses armor repair and ramming',()=>{
 const s={...player(),mounted:true,convoy:{},loadouts:{jinx:{vehicleType:'vamp',vehicleHP:200}}};
 assert(useSoloMove(s,1));assert.equal(s.loadouts.jinx.vehicleHP,260);
 assert(useSoloMove(s,0));assert(s.convoy.boostTime>0);
});
test('both aircraft keep constant shot velocity and straight screen paths through lane changes',()=>{
 const e=createEncounter({airborne:true});
 e.rattler.gunTimer=0;e.rattler.lockTime=.001;
 e.rattler.lockTarget={x:350,y:300,lane:550};
 updateAirBattle(e,new Set(),1/120,{fire:true,missile:true});
 const shots=e.projectiles.map(p=>({p,velocity:[p.vx,p.vy,p.vlane],start:projectPoint(p.x,p.y,p.lane)}));
 for(const team of ['friendly','enemy'])for(const kind of ['bullet','missile'])assert(shots.some(({p})=>p.team===team&&p.kind===kind));
 for(let i=1;i<=45;i++){
  updateAirBattle(e,new Set(['w','d']),1/120);
  for(const {p,velocity,start} of shots){
   assert.deepEqual([p.vx,p.vy,p.vlane],velocity);
   assert.equal(p.homing,0);
   if(p.team==='friendly')assert.equal(Math.abs(p.vy)+Math.abs(p.vlane),0);
   assert(Math.abs(projectPoint(p.x,p.y,p.lane).y-start.y-(p.vy+.4*p.vlane)*i/120)<1e-6);
  }
 }
});
