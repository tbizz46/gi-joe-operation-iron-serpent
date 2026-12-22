import test from 'node:test';import assert from 'node:assert/strict';
import {ROSTER,validSquad} from '../src/roster.js';
import {WEAPONS,newLoadout,createDrop,collectDrop,spendRound,cycleWeapon} from '../src/arsenal.js';
import {advanceSpecial,contact,activateSpecial,updateBossSpecial} from '../src/specials.js';
import {MISSIONS,CAMPAIGN_ORDER,createEnemies} from '../src/campaign.js';
import {movePlayer} from '../src/movement.js';
function fixture(id){const actor={hero:id,x:500,y:650,ground:650,dir:1};const enemies=[{x:670,y:650,ground:650,hp:1000},{x:820,y:650,ground:650,hp:1000}];const state={...actor,worldWidth:4300,squad:[],hp:45,enemies,loadouts:{[id]:newLoadout()},charges:[],shots:[{x:600,enemy:true}],rally:0,cloak:0,recon:0,shield:0,poison:3};return {actor,state};}
const hooks={hit:(e,d)=>e.hp-=d,shot:()=>{},effect:()=>{}};
test('28 unique operatives require exactly three distinct known characters',()=>{assert.equal(ROSTER.length,28);assert.equal(new Set(ROSTER.map(h=>h.sprite)).size,28);assert(validSquad(['doc','jinx','roadblock']));assert(!validSquad(['duke','duke','snake']));assert(!validSquad(['duke','scarlett']));assert(!validSquad(['duke','scarlett','invalid']));});
test('weapon drops equip stronger guns and consume real ammunition without going negative',()=>{const l=newLoadout();const d=createDrop({x:200,ground:650},1);assert.equal(d.kind,'heavy');collectDrop(l,d);assert.equal(l.weapon,'heavy');assert(spendRound(l).damage>WEAPONS.rifle.damage);for(let i=0;i<99;i++)spendRound(l);assert.equal(l.ammo.heavy,0);assert.equal(spendRound(l).kind,'rifle');assert.equal(l.ammo.heavy,0);l.ammo.rifle=0;assert.equal(spendRound(l),null);});
test('ammo crates refill all types with caps; tanks and bosses yield heavy equipment',()=>{const l=newLoadout();for(let i=0;i<30;i++)collectDrop(l,{kind:'ammo'});assert.equal(l.ammo.rifle,600);assert.equal(l.ammo.launcher,24);assert.equal(createDrop({vehicle:true},2).kind,'launcher');assert.equal(createDrop({boss:true},2).kind,'minigun');collectDrop(l,{kind:'launcher'});assert.equal(l.weapon,'launcher');assert.notEqual(cycleWeapon(l),'launcher');});
for(const h of ROSTER)test(`${h.name}: ${h.special} has a real effect and its own cooldown`,()=>{const {state,actor}=fixture(h.id);assert(activateSpecial(state,actor,hooks));assert.equal(state.loadouts[h.id].specialUses,1);assert.equal(state.loadouts[h.id].specialCooldown,h.cooldown);assert(!activateSpecial(state,actor,hooks));
 advanceSpecial(state,actor,contact[h.id]-.01,hooks);
 assert.equal(actor.specialPending,true);
 advanceSpecial(state,actor,.01,hooks);
 assert.equal(actor.specialPending,false);
 const before=JSON.stringify(state);
 advanceSpecial(state,actor,1,hooks);
 assert.equal(JSON.stringify(state),before);
 const effects={
 falcon:()=>state.shield===3&&state.loadouts.falcon.ammo.rifle===300,
 chuckles:()=>state.shots.at(-1).weapon==='toss',biglob:()=>state.charges[0].x===670,
 tunnelrat:()=>state.cloak===3&&state.enemies[0].hp===600,law:()=>state.shots.at(-1).weapon==='order',
 quickkick:()=>actor.x===820&&state.enemies[0].hp===690,alpine:()=>state.enemies[0].x===585,
 bazooka:()=>state.shots.filter(b=>b.rocket).length===2,mercer:()=>!state.shots.length&&state.enemies[0].hp===680,
 taurus:()=>state.enemies[0].x>670&&state.enemies[0].stun===3,reddog:()=>actor.x===820&&state.shield===3,
 rockroll:()=>state.loadouts.rockroll.ammo.rifle===360&&state.enemies[0].stun===3,
 lifeline:()=>state.hp===100&&state.shield===2,iceberg:()=>state.recon===8,hawk:()=>state.charges.length===3,
 sarge:()=>state.shield===5&&state.enemies[0].stun===3,duke:()=>state.rally===8,scarlett:()=>state.shots.at(-1).weapon==='bolt'&&state.shots.at(-1).blastRadius===270,snake:()=>actor.x>500&&state.shield>0,roadblock:()=>state.enemies[0].stun===3,flint:()=>state.charges.length===3,ladyjaye:()=>state.shots.at(-1).weapon==='javelin'&&state.shots.at(-1).damage===280,gungho:()=>state.enemies[0].stun>0,beachhead:()=>state.cloak===5,shipwreck:()=>state.charges.length===3,stalker:()=>state.recon===9&&state.loadouts[h.id].ammo.rifle===300,doc:()=>state.hp===110&&state.poison===0,jinx:()=>state.shots.length===0&&state.shield>0};assert(effects[h.id]());});
test('eleven-mission progression continues beyond the Rattler to the Air Chariot',()=>{let stage=1;const visited=[];while(stage){assert(!visited.includes(stage));visited.push(stage);stage=MISSIONS[stage].next;}assert.deepEqual(visited,CAMPAIGN_ORDER);assert.equal(visited.length,11);assert.equal(visited.at(-1),9);for(const n of [4,5,6])assert(MISSIONS[n].width>3360);});
test('expanded worlds have reachable far borders and unique Cobra bosses',()=>{const names=[];for(const stage of [2,4,5,6,11]){const p={stage,worldWidth:MISSIONS[stage].width,x:MISSIONS[stage].width-120,y:650,ground:650,vy:0,dir:1};movePlayer(p,new Set(['d']),1/6);assert(p.x>MISSIONS[stage].width-120);for(const b of createEnemies(stage).filter(e=>e.boss)){assert(b.x<p.worldWidth-100);names.push(b.name);}}assert.equal(new Set(names).size,7);});
for(const stage of [2,4,5,6])for(const boss of createEnemies(stage).filter(e=>e.boss))test(`${boss.name} warns before ${boss.power} and executes the attack`,()=>{const {state}=fixture('duke');boss.specialTimer=0;let warnings=0;const callbacks={shot:(x,y,dir,enemy,damage,lane)=>state.shots.push({x,y,dir,enemy,damage,lane}),hurt:d=>state.hp-=d,warn:()=>warnings++};updateBossSpecial(boss,state,.01,callbacks);assert.equal(warnings,1);assert(boss.warning);assert.equal(boss.specialUses||0,0);updateBossSpecial(boss,state,1,callbacks);if(boss.power==='bludd'){assert(boss.warning);updateBossSpecial(boss,state,.36,callbacks);assert.equal(boss.specialTimer,8);assert.deepEqual(state.charges.map(c=>c.damage),[13,13,13]);}assert.equal(boss.specialUses,1);assert(!boss.warning);assert(boss.specialTimer>0);});
