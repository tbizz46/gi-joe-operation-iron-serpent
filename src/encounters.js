import {deployCommanderGuards} from './cobra-forces.js';
import {unprojectX,viewBounds} from './depth.js';
// Stage-authored enemies enter in finite, alternating left/right waves.
// Keeping reserves in the enemy list also keeps campaign clear checks honest.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function prepareEncounters(enemies,stage,width,waveSize=4){
 const troops=enemies.filter(e=>!e.boss&&!e.bodyguard);
 for(const e of enemies.filter(e=>!e.boss&&!e.dojoGuard))e.reserve=true;
 for(const e of enemies.filter(e=>e.boss))if(e.power==='pythona')e.attackSide=-1;else if(e.power==='nemesis')e.attackSide=1;
 return {wave:0,waveSize,total:Math.ceil(troops.length/waveSize),queue:troops,active:[],lock:null,timer:0,cue:0,spawned:{left:0,right:0},nextX:0,stage,width};
}
export function updateEncounters(state,dt,screenWidth=1440){
 const d=state.encounters;if(!d)return null;
 if(d.stage===11){
  const shadow=state.enemies[0];
  let joined=false;
  for(const guard of state.enemies.filter(e=>e.dojoGuard&&e.reserve)){
   const partner=state.enemies.find(e=>e.dojoGuard&&!e.reserve&&e.attackSide===guard.attackSide);
   if(shadow.hp>shadow.max/2&&partner?.hp>0)continue;
   guard.reserve=false;
   guard.x=guard.attackSide<0?130:1310;
   state.smokeClouds.push({x:guard.x,ground:guard.ground,age:0});
   joined=true;
  }
  return joined?'reinforce':null;
 }
 // A lone operative clears the patrols before the commander joins in.
 if(state.solo&&d.total){
  const fighting=d.queue.length>0||d.active.some(e=>e.hp>0);
  for(const boss of state.enemies)if(boss.boss)boss.reserve=fighting;
 }
 deployCommanderGuards(state);d.timer+=dt;d.cue=Math.max(0,d.cue-dt);if(!d.total)return null;
 if(d.lock&&d.active.every(e=>e.hp<=0)){const bossNearby=state.enemies.some(e=>e.boss&&!e.reserve&&e.hp>0&&e.x>d.lock.left-80&&e.x<d.lock.right+80);d.lock=null;d.cue=bossNearby?0:3;d.nextX=Math.min(state.worldWidth-600,Math.max(state.x+650,(d.queue[0]?.x??state.x+1220)-400));return bossNearby?'boss':'clear';}
 if(d.lock){const bounds=viewBounds(state.ground,d.lock.left,screenWidth,110);state.x=clamp(state.x,Math.max(100,bounds.left),Math.min(state.worldWidth-100,bounds.right));return null;}
 if(!d.queue.length||state.x<d.nextX||state.convoy&&!state.convoy.deployed&&!state.mounted)return null;
 const left=clamp(state.camera,0,Math.max(0,state.worldWidth-screenWidth));
 d.lock={left,right:left+screenWidth};d.wave++;d.active=d.queue.splice(0,d.waveSize);d.cue=2.8;
 d.active.forEach((e,i)=>{const side=i%2===0?-1:1;e.reserve=false;e.entering=true;e.attackSide=side;e.arenaLeft=left+90;e.arenaRight=left+screenWidth-90;e.entryLeft=left+75;e.entryRight=left+screenWidth-75;e.ground=clamp(state.ground+(i%3-1)*55,525,725);e.x=unprojectX(side<0?-115-Math.floor(i/2)*85:screenWidth+115+Math.floor(i/2)*85,e.ground,left);e.y=e.ground-(e.glider?230:0);e.vy=0;e.fire=2.4+i*.3;e.jumpTimer=2+i*.3;d.spawned[side<0?'left':'right']++;});
 return 'ambush';
}
export function encounterSnapshot(d){return d?{wave:d.wave,total:d.total,reserves:d.queue.length,active:d.active.filter(e=>e.hp>0).length,locked:!!d.lock,cue:d.cue,spawned:{...d.spawned}}:null;}
