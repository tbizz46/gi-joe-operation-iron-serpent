import {recruits} from './recruits.js';
import {gunMuzzle,registerShot} from './combat-feedback.js';
import {updateCobraLaBoss} from './cobra-la-combat.js';
import {HERO_HP,livingCrew} from './squad-life.js';
import {hero} from './roster.js';
export const SPECIAL_DURATION=1.2;
// Seconds from the first pose to the contact or release frame.
export const contact = {
 ...Object.fromEntries(recruits.map(h=>[h.id,h.id==='chuckles'?.5:.4])),
 duke:.38, scarlett:.43, snake:.26, roadblock:.28, flint:.48, ladyjaye:.48,
 gungho:.5, beachhead:.38, shipwreck:.48, stalker:.3, doc:.55, jinx:.30, sarge:.47
};
export function activateSpecial(state,actor,hooks){
 const def=hero(actor.hero),loadout=state.loadouts[def.id];if(!loadout||actor.hp===0||actor.death||loadout.specialCooldown>0||actor.hidden)return false;
 loadout.specialCooldown=def.cooldown;loadout.specialUses++;actor.specialTime=SPECIAL_DURATION;
 // Keep the blade and its afterimages pointed along the dash even
 // when the strike removes the target and auto-facing turns around.
 if(def.id==='snake')actor.dashFacing=actor.dir;
 actor.specialPending=true;
 return true;
}
export function advanceSpecial(state,actor,dt,hooks){
 if(!(actor.specialTime>0))return;
 if(actor.death||actor.hp===0||actor.hidden){actor.specialTime=0;actor.specialPending=false;return;}
 actor.specialTime=Math.max(0,actor.specialTime-dt);
 if(actor.mounted){actor.specialPending=false;return;}
 if(!actor.specialPending||SPECIAL_DURATION-actor.specialTime+1e-6<contact[actor.hero])return;
 actor.specialPending=false;
 const def=hero(actor.hero);
 const distance=e=>Math.hypot(e.x-actor.x,e.ground-actor.ground);
 const enemies=state.enemies.filter(e=>e.hp>0&&!e.reserve&&distance(e)<1350)
  .sort((a,b)=>distance(a)-distance(b));
 const target=enemies[0],near=enemies.filter(e=>distance(e)<560);
 const damage=(targets,amount)=>targets.forEach(e=>hooks.hit(e,amount,e.x,e.y-60));
 const stun=seconds=>near.forEach(e=>e.stun=Math.max(e.stun||0,seconds));
 const guard=seconds=>state.shield=Math.max(state.shield||0,seconds);
 const blast=(x,ground,damage,radius,life)=>state.charges.push({x,ground,y:ground,life,max:life,damage,radius,enemy:false});
 hooks.effect(actor.x,actor.y-70,def.color,10);
 const dir=actor.dir||1;
 const resupply=rounds=>{
  for(const {ammo} of Object.values(state.loadouts))ammo.rifle=Math.min(600,ammo.rifle+rounds);
 };
 const launch=(weapon,height,speed,damage,blastRadius=0)=>state.shots.push({
  x:actor.x+dir*34,y:actor.y-height,lane:actor.ground,vx:dir*speed,vy:0,vlane:0,
  life:1.65,enemy:false,weapon,damage,blastRadius,rocket:weapon==='launcher'
 });
 switch(def.id){
  case 'falcon':guard(3);resupply(120);break;
  case 'chuckles':launch('toss',125,690,500,205);break;
  case 'biglob':blast(target?.x??actor.x+dir*260,target?.ground??actor.ground,390,220,.38);break;
  case 'tunnelrat':state.cloak=3;if(target)damage([target],400);break;
  case 'law':launch('order',44,660,335);break;
  case 'quickkick':
  case 'reddog':
   guard(def.id==='reddog'?3:1.5);
   damage(near.filter(e=>(e.x-actor.x)*dir>=0&&Math.abs(e.ground-actor.ground)<95),310);
   actor.x=Math.min(state.worldWidth-130,Math.max(100,actor.x+dir*320));break;
  case 'alpine':{
   const foot=enemies.find(e=>!e.boss&&!e.vehicle&&!e.glider&&!e.bodyguard);
   if(foot){foot.x=actor.x+dir*85;foot.y+=actor.ground-foot.ground;foot.ground=actor.ground;foot.stun=3;damage([foot],240);}
   else if(target)damage([target],280);
   break;
  }
  case 'bazooka':launch('launcher',85,760,275,165);launch('launcher',115,940,275,165);break;
  case 'mercer':state.shots=state.shots.filter(b=>!b.enemy);damage(near.filter(e=>(e.x-actor.x)*dir>=0),320);break;
  case 'taurus':
   stun(3);damage(near,200);
   for(const e of near)if(!e.boss&&!e.vehicle)e.x=Math.max(80,Math.min(state.worldWidth-80,e.x+Math.sign(e.x-actor.x)*160));
   break;
  case 'rockroll':resupply(180);stun(3);damage(near,130);break;
  case 'lifeline':
   for(const m of livingCrew(state))m.hp=Math.min(HERO_HP,m.hp+55);
   guard(2);break;
  case 'iceberg':state.recon=8;break;
  case 'hawk':
   for(let i=-1;i<=1;i++)blast((target?.x??actor.x+dir*350)+i*140,target?.ground??actor.ground,230,195,.4+i*.14);
   break;
  case 'sarge':
   guard(5);stun(3);break;
  case 'duke':
   state.rally=8;break;
  case 'scarlett':
  case 'ladyjaye': {
   // Detach the projectile from the performer at the release frame.
   const spear=def.id==='ladyjaye',dir=actor.dir||1;
   state.shots.push({x:actor.x+dir*80,y:actor.y-112,lane:actor.ground,
    vx:dir*(spear?1450:1230),vy:0,vlane:0,life:1.25,enemy:false,
    weapon:spear?'javelin':'bolt',damage:spear?280:360,
    struck:spear?new Set():null,blastRadius:spear?0:270});
   break;
  }
  case 'snake':
   damage(near,270);
   actor.x=Math.min(state.worldWidth-130,Math.max(100,actor.x+(actor.dashFacing??actor.dir)*300));
   guard(2);break;
  case 'roadblock':
   for(let i=-2;i<=2;i++)hooks.shot(actor.x+actor.dir*50,actor.y-100+i*20,actor.dir,false,60,actor.ground+i*20);
   stun(3);damage(near,120);break;
  case 'flint':
  case 'shipwreck': {
   const mines=def.id==='shipwreck';
   for(let i=0;i<3;i++){
    const mark=enemies[i]||target;
    const x=mark?.x??actor.x+actor.dir*200;
    blast(x+(enemies[i]?0:i===1?-150:150),mark?.ground??actor.ground,mines?225:170,mines?250:215,(mines?.55:.15)+i*.18);
   }
   break;
  }
  case 'gungho':
   stun(3.5);damage(near,240);break;
  case 'beachhead':
   state.cloak=5;if(target)damage([target],420);break;
  case 'stalker':
   state.recon=9;
   // The solo scout needs an opening against melee opponents too.
   if(state.solo)stun(1.5);
   for(const {ammo} of Object.values(state.loadouts))ammo.rifle=Math.min(600,ammo.rifle+120);
   break;
  case 'doc':
   for(const member of livingCrew(state)){
    member.hp=Math.min(HERO_HP,member.hp+65);
    member.poison=0;
   }
   break;
  case 'jinx':
   damage(near,300);state.shots=state.shots.filter(b=>!b.enemy);guard(2.5);break;
 }
 return true;
}
export const BOSS_MOVES={tomax:'CROSSFIRE BURST',xamot:'FLANKING ASSAULT',shadow:'BLADE DASH',bludd:'MISSILE VOLLEY',zartan:'CHAMELEON AMBUSH',firefly:'SABOTAGE MINES',destro:'ROCKET BARRAGE',baroness:'SNIPER LOCK',serpentor:'VENOM FAN',pythona:'VENOM CLAW AMBUSH',nemesis:'WING DIVE',chariot:'AIR CHARIOT CANNON LOCK'};
export function updateBossSpecial(enemy,state,dt,hooks){
 if(!enemy.boss||!enemy.power||enemy.hp<=0)return;
 if(['pythona','nemesis'].includes(enemy.power)){updateCobraLaBoss(enemy,state,dt,hooks);return;}
 enemy.specialTimer=(enemy.specialTimer??2.8)-dt;
 if(enemy.warning){enemy.warning.life-=dt;if(enemy.warning.life>0)return;
  const warning=enemy.warning;enemy.warning=null;enemy.specialTimer=enemy.power==='baroness'?5:enemy.power==='bludd'?8:6.5;enemy.specialUses=(enemy.specialUses||0)+1;
  const dir=state.x<enemy.x?-1:1;
  // Parallel volleys originate on the attacker's lanes. The warning only
  // stores a target position for ground effects and movement abilities.
  let volleyOrigin;
  function volley(offset,height,damage){
   const lane=enemy.ground+offset;
   if(lane<500||lane>745)return null;
   if(!volleyOrigin){
    registerShot(enemy,enemy.vehicle?'minigun':'rifle');
    volleyOrigin=enemy.vehicle?{x:enemy.x,y:enemy.y-height}:gunMuzzle({...enemy,dir},'rifle',height);
   }
   hooks.shot(volleyOrigin.x,volleyOrigin.y+offset,dir,true,damage,lane);
   return state.shots.at(-1);
  }
  if(enemy.power==='tomax'||enemy.power==='xamot'){
   if(enemy.power==='xamot'){
    enemy.x=Math.max(180,Math.min(state.worldWidth-180,warning.x+dir*340));enemy.ground=Math.max(525,Math.min(725,warning.lane+65));enemy.y=enemy.ground;enemy.vy=-540;enemy.flipTime=0;
   }
   const twin=state.enemies.find(e=>e.hp>0&&e!==enemy&&['tomax','xamot'].includes(e.power));
   enemy.enraged=!twin;enemy.specialTimer=twin?5.4:3.8;
   for(let i=-1;i<=1;i++)volley(i*30,100,twin?10:13);
  }
  if(enemy.power==='shadow'){enemy.x=Math.max(160,Math.min(state.worldWidth-150,warning.x));enemy.ground=warning.lane;enemy.y=enemy.ground;enemy.vy=0;enemy.flipTime=0;if(Math.abs(state.x-enemy.x)<150&&Math.abs(state.ground-warning.lane)<45)hooks.hurt(17);}
  if(enemy.power==='bludd'||enemy.power==='destro'){
   registerShot(enemy,'launcher');
   for(let i=-1;i<=1;i++)state.charges.push({x:warning.x+i*140,ground:warning.lane,y:warning.lane,life:.65+Math.abs(i)*.2,max:.85,damage:enemy.power==='bludd'?13:16,radius:95,enemy:true});
  }
  if(enemy.power==='zartan'){enemy.cloak=2.7;for(let i=-1;i<=1;i++)volley(i*34,90,8);}
  if(enemy.power==='firefly')for(let i=-1;i<=1;i++)state.charges.push({x:warning.x+i*135,ground:warning.lane+i*35,y:warning.lane+i*35,life:1.35,max:1.35,damage:20,radius:100,enemy:true});
  if(enemy.power==='baroness'){const b=volley(0,104,24);if(b)b.vx=dir*1600;}
  if(enemy.power==='serpentor')for(let i=-2;i<=2;i++){const b=volley(i*30,90,9);if(b)b.poison=true;}
  if(enemy.power==='chariot'){const enraged=enemy.hp<enemy.max*.4;enemy.moveName=enraged?'EMPEROR’S FURY':'CANNON LOCK';for(let i=-2;i<=2;i++)state.charges.push({x:warning.x+i*150,ground:warning.lane+i*15,life:.7+Math.abs(i)*.15,max:1,damage:enraged?34:25,radius:105,enemy:true});for(let i=-2;i<=2;i++){const b=volley(i*34,95,enraged?15:11);if(b)b.poison=true;}enemy.specialTimer=enraged?3.8:5.5;}
 }else if(enemy.specialTimer<=0){enemy.warning={life:enemy.power==='bludd'?1.35:.95,x:state.x,lane:state.ground,name:BOSS_MOVES[enemy.power]};hooks.warn(enemy.name+': '+BOSS_MOVES[enemy.power]);}
}
