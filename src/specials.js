import {updateCobraLaBoss} from './cobra-la-combat.js';
import {HERO_HP} from './squad-life.js';
import {hero} from './roster.js';
export const SPECIAL_DURATION=1.2;
// Seconds from the first pose to the contact or release frame.
export const contact = {
 duke:.38, scarlett:.43, snake:.26, roadblock:.28, flint:.48, ladyjaye:.48,
 gungho:.5, beachhead:.38, shipwreck:.48, stalker:.3, doc:.55, jinx:.30, sarge:.47
};
export function activateSpecial(state,actor,hooks){
 const def=hero(actor.hero),loadout=state.loadouts[def.id];if(!loadout||actor.hp===0||actor.death||loadout.specialCooldown>0||actor.hidden)return false;
 loadout.specialCooldown=def.cooldown;loadout.specialUses++;actor.specialTime=SPECIAL_DURATION;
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
 const def=hero(actor.hero),loadout=state.loadouts[def.id];
 const living=state.enemies.filter(e=>e.hp>0&&!e.reserve),near=living.filter(e=>Math.abs(e.x-actor.x)<520&&Math.abs(e.ground-actor.ground)<130);
 const damage=(targets,amount)=>targets.forEach(e=>hooks.hit(e,amount,e.x,e.y-60));
 const blast=(x,lane,amount,radius=210,delay=.05)=>state.charges.push({x,ground:lane,y:lane,life:delay,max:delay,damage:amount,radius,enemy:false});
 hooks.effect(actor.x,actor.y-70,def.color,10);
 if(def.id==='sarge'){state.shield=Math.max(state.shield||0,3);near.forEach(e=>e.stun=Math.max(e.stun||0,1.5));}
 if(def.id==='duke')state.rally=6;
 if(def.id==='scarlett'){const target=living.slice().sort((a,b)=>Math.abs(a.x-actor.x)-Math.abs(b.x-actor.x))[0];if(target)blast(target.x,target.ground,210,170,.45);}
 if(def.id==='snake'){damage(near.filter(e=>Math.abs(e.x-actor.x)<350),170);actor.x=Math.min(state.worldWidth-130,Math.max(100,actor.x+actor.dir*240));state.shield=1.2;}
 if(def.id==='roadblock'){for(let i=-2;i<=2;i++)hooks.shot(actor.x+actor.dir*50,actor.y-100,actor.dir,false,35,actor.ground+i*20);near.forEach(e=>e.stun=3);}
 if(def.id==='flint')for(let i=1;i<=3;i++)blast(actor.x+actor.dir*i*150,actor.ground,110,120,i*.22);
 if(def.id==='ladyjaye'){damage(living.filter(e=>Math.abs(e.ground-actor.ground)<60&&(e.x-actor.x)*actor.dir>0&&Math.abs(e.x-actor.x)<1100),150);state.traces.push({ground:actor.ground,x:actor.x,y:actor.y-100,end:actor.x+actor.dir*1000,color:def.color,life:.45});}
 if(def.id==='gungho'){damage(near.filter(e=>Math.abs(e.x-actor.x)<300),135);near.forEach(e=>e.stun=2.5);}
 if(def.id==='beachhead'){state.cloak=4;if(near[0])damage([near[0]],240);}
 if(def.id==='shipwreck')for(let i=0;i<3;i++)blast(actor.x+actor.dir*(100+i*130),actor.ground,150,170,1+i*.2);
 if(def.id==='stalker'){state.recon=6;loadout.ammo.rifle=Math.min(600,loadout.ammo.rifle+60);}
 if(def.id==='doc'){state.hp=Math.min(HERO_HP,state.hp+35);state.poison=0;}
 if(def.id==='jinx'){damage(near.filter(e=>Math.abs(e.x-actor.x)<300),180);state.shots=state.shots.filter(b=>!b.enemy||Math.abs(b.x-actor.x)>450);state.shield=1.5;}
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
  if(enemy.power==='tomax'||enemy.power==='xamot'){
   if(enemy.power==='xamot'){
    enemy.x=Math.max(180,Math.min(state.worldWidth-180,warning.x+dir*340));enemy.ground=Math.max(525,Math.min(725,warning.lane+65));enemy.y=enemy.ground;enemy.vy=-540;enemy.flipTime=0;
   }
   const twin=state.enemies.find(e=>e.hp>0&&e!==enemy&&['tomax','xamot'].includes(e.power));
   enemy.enraged=!twin;enemy.specialTimer=twin?5.4:3.8;
   for(let i=-1;i<=1;i++)hooks.shot(enemy.x,enemy.y-100,state.x<enemy.x?-1:1,true,twin?10:13,warning.lane+i*30);
  }
  if(enemy.power==='shadow'){enemy.x=Math.max(160,Math.min(state.worldWidth-150,warning.x));enemy.ground=warning.lane;enemy.y=enemy.ground;enemy.vy=0;enemy.flipTime=0;if(Math.abs(state.x-enemy.x)<150&&Math.abs(state.ground-warning.lane)<45)hooks.hurt(17);}
  if(enemy.power==='bludd'||enemy.power==='destro')for(let i=-1;i<=1;i++)state.charges.push({x:warning.x+i*140,ground:warning.lane,y:warning.lane,life:.65+Math.abs(i)*.2,max:.85,damage:enemy.power==='bludd'?13:16,radius:95,enemy:true});
  if(enemy.power==='zartan'){enemy.cloak=2.7;for(let i=-1;i<=1;i++)hooks.shot(enemy.x,enemy.y-90,dir,true,8,warning.lane+i*34);}
  if(enemy.power==='firefly')for(let i=-1;i<=1;i++)state.charges.push({x:warning.x+i*135,ground:warning.lane+i*35,y:warning.lane+i*35,life:1.35,max:1.35,damage:20,radius:100,enemy:true});
  if(enemy.power==='baroness'){hooks.shot(enemy.x,enemy.y-104,dir,true,24,warning.lane);const b=state.shots.at(-1);b.vx=dir*1600;b.y=warning.lane-104;}
  if(enemy.power==='serpentor')for(let i=-2;i<=2;i++){hooks.shot(enemy.x,enemy.y-90,dir,true,9,warning.lane+i*30);state.shots.at(-1).poison=true;}
  if(enemy.power==='chariot'){const enraged=enemy.hp<enemy.max*.4;enemy.moveName=enraged?'EMPEROR’S FURY':'CANNON LOCK';for(let i=-2;i<=2;i++)state.charges.push({x:warning.x+i*150,ground:warning.lane+i*15,life:.7+Math.abs(i)*.15,max:1,damage:enraged?34:25,radius:105,enemy:true});for(let i=-2;i<=2;i++){hooks.shot(enemy.x,warning.lane-95,dir,true,enraged?15:11,warning.lane+i*34);state.shots.at(-1).poison=true;}enemy.specialTimer=enraged?3.8:5.5;}
 }else if(enemy.specialTimer<=0){enemy.warning={life:enemy.power==='bludd'?1.35:.95,x:state.x,lane:state.ground,name:BOSS_MOVES[enemy.power]};hooks.warn(enemy.name+': '+BOSS_MOVES[enemy.power]);}
}
