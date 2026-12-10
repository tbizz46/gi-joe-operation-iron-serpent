import {aimProjectile} from './projectiles.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function updateCobraLaBoss(e,s,dt,hooks){
 e.specialTimer=(e.specialTimer??2)-dt;e.bioCycle??=0;e.scriptedMotion=false;
 if(e.flight){
  e.scriptedMotion=true;const f=e.flight;f.time+=dt;const t=f.time;
  e.dir=s.x<e.x?-1:1;e.flipTime=0;e.melee=null;e.vy=0;
  if(t<.7){e.y=e.ground-210*Math.sin(t/.7*Math.PI/2);e.moveName='WING ASCENT';}
  else if(t<1.45){e.y=e.ground-210-Math.sin(t*14)*9;e.x+=clamp(s.x-e.x,-190*dt,190*dt);e.moveName='AIRBORNE · ELBOW BLADES';}
  else if(t<2.15){
   if(!f.dive){f.dive=true;f.sx=e.x;f.sy=e.y;f.sg=e.ground;f.tx=clamp(s.x+e.dir*90,130,s.worldWidth-130);f.tg=s.ground;}
   const p=(t-1.45)/.7;e.x=f.sx+(f.tx-f.sx)*p;e.ground=f.sg+(f.tg-f.sg)*p;e.y=f.sy+(f.tg-f.sy)*p;e.moveName='WING DIVE · BLADE SWEEP';
   if(!f.hit&&Math.abs(s.x-e.x)<125&&Math.abs(s.ground-e.ground)<55&&Math.abs(s.y-e.y)<150){hooks.hurt(e.hp<e.max*.5?32:26);f.hit=true;}
  }else{e.y=e.ground;e.flight=null;e.scriptedMotion=false;e.specialTimer=e.hp<e.max*.5?2.4:3.3;e.warning=null;e.moveName='LANDING';}
  e.air=Math.max(0,e.ground-e.y);e.motionCounts??={run:0,jump:0,flip:0};e.motionCounts.run++;return;
 }
 if(e.warning){
  e.warning.life-=dt;if(e.warning.life>0)return;
  const w=e.warning;e.warning=null;e.specialUses=(e.specialUses||0)+1;e.bioCycle++;
  if(e.power==='nemesis'){
   if(e.bioCycle%2){e.flight={time:0,hit:false};e.scriptedMotion=true;e.moveName='WING ASCENT';e.specialTimer=99;}
   else{e.moveName='TENTACLE LASH';e.tentacleTime=.65;if(Math.abs(e.x-s.x)<260&&Math.abs(e.ground-s.ground)<65&&s.y>s.ground-110)hooks.hurt(24);e.specialTimer=e.hp<e.max*.5?2.2:3.2;}
  }else{
   if(e.bioCycle%2){e.moveName='ACID CLAW RUSH';e.cloak=.35;e.rush={time:0,x:e.x,ground:e.ground,tx:clamp(w.x+(s.x<e.x?85:-85),130,s.worldWidth-130),tg:w.lane,hit:false};}
   else{
    e.moveName='SPORE BURST';for(let i=-2;i<=2;i++){const b={x:e.x+e.dir*25,y:e.y-100,lane:e.ground,vx:e.dir*430,life:2.8,enemy:true,damage:12,poison:true,bio:'spore'};aimProjectile(b,{x:s.x,y:s.y+i*16,ground:clamp(s.ground+i*22,500,745)},85);s.shots.push(b);}
   }
   e.specialTimer=e.hp<e.max*.5?2.0:3.0;
  }
 }else if(e.specialTimer<=0&&!e.rush){
  const name=e.power==='nemesis'?(e.bioCycle%2?'TENTACLE LASH · KEEP DISTANCE':'WING DIVE · ROLL AWAY'):(e.bioCycle%2?'SPORE BURST · CHANGE LANE':'ACID CLAW RUSH · DODGE');
  e.warning={life:e.hp<e.max*.5?.75:1.05,x:s.x,lane:s.ground,name};hooks.warn(e.name+': '+name);
 }
 if(e.rush){
  e.scriptedMotion=true;const r=e.rush;r.time+=dt;const p=Math.min(1,r.time/.6);e.x=r.x+(r.tx-r.x)*p;e.ground=r.ground+(r.tg-r.ground)*p;e.y=e.ground-35*Math.sin(p*Math.PI);e.air=e.ground-e.y;e.melee={kind:'punch',time:.26,duration:.48,impact:.25,resolved:true};
  if(!r.hit&&Math.abs(e.x-s.x)<125&&Math.abs(e.ground-s.ground)<48&&Math.abs(e.y-s.y)<110){if(hooks.hurt(22)!==false)hooks.venom?.(5);r.hit=true;}
  if(p>=1){e.rush=null;e.melee=null;e.scriptedMotion=false;}
 }
 e.tentacleTime=Math.max(0,(e.tentacleTime||0)-dt);
}
