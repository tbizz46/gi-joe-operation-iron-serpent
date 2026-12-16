import {projectPoint,unprojectX} from './depth.js';
// Each commander keeps a finite personal detail out of the marching waves.
const DETAILS={
 zartan:[['BUZZER',28,'dreadnok-denim'],['RIPPER',29,'dreadnok-green'],['TORCH',30,'dreadnok-leather']],
 shadow:[['WHITE NINJA',31,'white-ninja']],bludd:[['BLUDD MERCENARY',27,'blue-red-visor']],
 firefly:[['SABOTEUR',33,'grey-camouflage']],destro:[['IRON GRENADIER',32,'black-gold']],
 baroness:[['BARONESS VIPER',27,'blue-red-visor']],tomax:[['CRIMSON GUARD',26,'crimson-red']],xamot:[['CRIMSON GUARD',26,'crimson-red']],
 serpentor:[['IMPERIAL GUARD',32,'black-gold']],chariot:[['COBRA-LA ROYAL GUARD',20,'organic-armor']],
 pythona:[['COBRA-LA ROYAL GUARD',20,'organic-armor']],nemesis:[['COBRA-LA ROYAL GUARD',20,'organic-armor']],
};
export function reinforceCommanders(enemies){
 const guards=[];
 for(const boss of enemies.filter(e=>e.boss)){
  boss.hp=boss.max=boss.power==='bludd'?1200:Math.max(1400,Math.round(boss.max*1.8));
  const detail=DETAILS[boss.power]||[['COBRA VIPER',27,'blue-red-visor']];
  for(let i=0;i<3;i++){const [name,sprite,uniform]=detail[i%detail.length],ground=Math.max(525,Math.min(725,boss.ground+(i-1)*45));guards.push({name,sprite,uniform,elite:true,bodyguard:true,leader:boss.power,leaderX:boss.x,x:boss.x-100-i*55,y:ground,ground,hp:220,max:220,damage:7,fire:2+i*.4,fireInterval:1.6});}
 }
 return [...enemies,...guards];
}
export function deployCommanderGuards(state){
 let deployed=0;
 for(const guard of state.enemies.filter(e=>e.bodyguard&&e.reserve)){
  const leader=state.enemies.find(e=>e.boss&&e.power===guard.leader);if(!leader||leader.reserve)continue;
  const p=projectPoint(leader.x,leader.y,leader.ground,state.camera);
  if(leader.hp>0&&(p.x< -50||p.x>1490||Math.abs(leader.x-state.x)>1300))continue;
  const siblings=state.enemies.filter(e=>e.bodyguard&&e.leader===guard.leader),i=siblings.indexOf(guard),side=i%2?-1:1;
  // In solo, the Dreadnoks take turns assisting Zartan.
  if(state.solo&&state.enemies.some(e=>e.bodyguard&&!e.reserve&&e.hp>0))continue;
  guard.reserve=false;guard.entering=true;guard.attackSide=side;guard.arenaLeft=state.camera+90;guard.arenaRight=state.camera+1350;
  guard.x=unprojectX(side<0?-90-i*35:1530+i*35,guard.ground,state.camera);guard.y=guard.ground;guard.fire=2.2+i*.3;deployed++;
 }
 return deployed;
}
export function addGliderSquad(enemies,stage){
 if(![1,3,4,5,6,7,10].includes(stage))return enemies;
 const gliders=Array.from({length:4},(_,i)=>({name:'COBRA C.L.A.W. GLIDER',sprite:5,glider:true,operator:'cobra-viper',x:1100+i*360,y:400,ground:650,hp:240,max:240,fire:2+i*.35,damage:6,fireInterval:1.9,flightClock:i*.8}));
 // Distribute pairs between ground troops instead of adding an aerial wall.
 const result=[...enemies];gliders.forEach((e,i)=>result.splice(Math.min(result.length,5+i*6),0,e));return result;
}
export function updateGlider(enemy,player,dt,worldWidth){
 const oldX=enemy.x;enemy.flightClock=(enemy.flightClock||0)+dt;
 const left=enemy.arenaLeft??140,right=Math.min(worldWidth-140,enemy.arenaRight??worldWidth-140);
 const side=enemy.attackSide??1;let goal=Math.max(left,Math.min(right,player.x+side*(360+Math.sin(enemy.flightClock*.5)*80)));
 // At an arena edge, cross to the side with room instead of parking directly
 // over a shooter, where the view and the rifle cannot show a clean aim line.
 if(Math.abs(goal-player.x)<240){const opposite=Math.max(left,Math.min(right,player.x-side*380));if(Math.abs(opposite-player.x)>240)goal=opposite;}
 enemy.x+=Math.max(-180*dt,Math.min(180*dt,goal-enemy.x));
 enemy.ground+=Math.max(-40*dt,Math.min(40*dt,player.ground-enemy.ground));
 // A low pass puts the pilot in reach of level fire. Jumping opens a longer window.
 enemy.altitude=147+Math.sin(enemy.flightClock*1.4)*95;enemy.y=enemy.ground-enemy.altitude;enemy.vy=0;enemy.air=enemy.altitude;
 enemy.dir=player.x<enemy.x?-1:1;enemy.bank=Math.sign(goal-enemy.x)*Math.min(.12,Math.abs(goal-enemy.x)/1800);
 if(enemy.entering&&enemy.x>=left&&enemy.x<=right)enemy.entering=false;
 enemy.run=Math.abs(enemy.x-oldX)>dt?1:0;enemy.moveName='GLIDE';return {running:false,jumping:false,flipping:false};
}
