import {widths,parkedWidth,airPorts as port} from './vehicle-scale.js';
import {addDestruction,registerHull,hasCombustion} from './destruction-art.js';
import {recoilPose} from './recoil.js';
import {vehicleCrewReady,drawCabinCrew} from './vehicle-crew.js';
import {projectPoint,projectGround,depthOrder} from './depth.js';
import {assetURL} from './asset-url.js';
import {drawFlame,drawComicImpacts} from './combat-fx.js';
const art={ready:false};
function image(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});}
function cut(image,sx,sy,width,height){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,sx,sy,width,height,0,0,width,height);
 const data=c.getImageData(0,0,width,height);for(let i=3;i<data.data.length;i+=4)data.data[i]=data.data[i]>=165?255:0;c.putImageData(data,0,0);return canvas;
}
export const siegeArtReady=Promise.all([image(assetURL('tomahawk.png')),image(assetURL('rattler.png')),image(assetURL('hiss.png')),image(assetURL('skyhawk.png')),vehicleCrewReady]).then(([craft,rattler,hiss,ordnance])=>{
 const half=Math.floor(craft.naturalWidth/2);art.empty=cut(craft,0,0,half,craft.naturalHeight);art.rattler=cut(rattler,0,0,rattler.naturalWidth,rattler.naturalHeight);art.hiss=cut(hiss,0,0,hiss.naturalWidth,hiss.naturalHeight);
 registerHull('hiss',art.hiss);
 registerHull('rattler',art.rattler);
 registerHull('tomahawk',art.empty);
 // Reuse the painted missile mounted on the generated aircraft asset.
 const missile=cut(ordnance,190,408,95,30);const body=document.createElement('canvas');body.width=95;body.height=30;const mc=body.getContext('2d');mc.beginPath();mc.moveTo(0,5);mc.lineTo(60,1);mc.lineTo(94,15);mc.lineTo(60,29);mc.lineTo(0,25);mc.closePath();mc.clip();mc.drawImage(missile,0,0);art.missile=body;art.ready=true;
});
export const siegeArtStatus=()=>({ready:art.ready});
export function drawCraft(ctx,x,y,{width=widths.tomahawk,time=0,tilt=0,flash=false,crew=[],steps=0}={}){
 if(!art.ready)return;
 const scale=width/610;
 // Use one airframe through boarding and flight. The crew, door, tyres
 // and both rotor discs stay registered even as the camera pulls back.
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(scale,scale);
 ctx.translate(-305,-247);
 if(flash)ctx.globalAlpha*=.62;
 ctx.drawImage(art.empty,0,0,610,610*art.empty.height/art.empty.width);
 // The pilot is visible through the sloped cockpit glass.
 ctx.save();ctx.beginPath();ctx.moveTo(421,195);ctx.lineTo(465,197);
 ctx.lineTo(503,257);ctx.lineTo(429,254);ctx.lineTo(417,238);ctx.closePath();ctx.clip();
 drawCabinCrew(ctx,crew[0]||'joe-driver',448,198,73);
 ctx.fillStyle='#8fbace33';ctx.fill();ctx.restore();
 // Passengers sit behind the cabin lip, in the order they climbed aboard.
 ctx.save();ctx.beginPath();ctx.rect(208,213,140,89);ctx.clip();
 for(let i=1;i<crew.length;i++)drawCabinCrew(ctx,crew[i],i===1?293:237,222,87);
 ctx.restore();
 if(steps>0){
  ctx.save();ctx.translate(234,307);ctx.scale(1,steps);
  for(const x of [0,67]){
   ctx.fillStyle='#252922';ctx.fillRect(x,0,5,66);
   ctx.fillStyle='#9b967a';ctx.fillRect(x,0,1,66);
  }
  for(const y of [0,22,44,65]){
   ctx.fillStyle='#161a19';ctx.fillRect(-2,y,76,5);
   ctx.fillStyle='#aaa692';ctx.fillRect(-2,y,76,2);
   ctx.fillStyle='#e9b049';ctx.fillRect(-2,y,10,2);ctx.fillRect(64,y,10,2);
  }
  ctx.restore();
 }
 for(const [fx,fy,rx] of [[136,79,150],[438,108,162]]){
  ctx.fillStyle='rgba(217,226,218,.095)';
  ctx.beginPath();ctx.ellipse(fx,fy,rx,19,0,0,Math.PI*2);ctx.fill();
  for(let blade=0;blade<4;blade++){
   const a=time*28+blade*Math.PI/2;
   ctx.strokeStyle='rgba(198,202,182,.57)';ctx.lineWidth=4;
   ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx+Math.cos(a)*rx,fy+Math.sin(a)*19);ctx.stroke();
  }
 }
 ctx.restore();
}
export function drawRotorWash(c,x,y,width,time,strength){
 c.save();c.translate(x,y);c.scale(width/610,1);
 c.globalAlpha*=strength;
 c.fillStyle='#080c0e55';c.beginPath();c.ellipse(0,0,247,19,0,0,Math.PI*2);c.fill();
 for(let i=0;i<32;i++){
  const t=(time*(.7+i%5*.084)+i*.618)%1;
  const dx=(i%2?1:-1)*(115+240*t),dy=(i%7-3)*6-t*t*49;
  c.fillStyle='rgba(213,195,150,'+(.17*Math.sin(t*Math.PI))+')';
  c.beginPath();c.ellipse(dx,dy,24+24*t,4+t*9,0,0,Math.PI*2);c.fill();
 }
 c.restore();
}
export function drawHiss(ctx,x,foot,{width=widths.hiss,dir=1,time=0,moving=false,wheelTravel=0}={}){
 if(!art.ready)return;const sprite=art.hiss,height=width*sprite.height/sprite.width;
 ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,foot,width*.44,12,0,0,Math.PI*2);ctx.fill();
 ctx.translate(x,foot+(moving?Math.sin(time*22)*.8:0));ctx.scale(dir,1);ctx.drawImage(sprite,-width/2,-height,width,height);
 if(moving){ctx.strokeStyle='rgba(181,183,164,.35)';ctx.lineWidth=2;for(let i=0;i<12;i++){const tx=((i*23+wheelTravel)%250)-125;ctx.beginPath();ctx.moveTo(tx,-12);ctx.lineTo(tx+6,-18);ctx.stroke();}}
 ctx.restore();
}
export function drawRattler(ctx,x,y,{width=widths.rattler,time=0,hp=1,hit=false,tilt=0}={}){
 if(!art.ready)return;const height=art.rattler.height/art.rattler.width*width;
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);if(hit)ctx.filter='brightness(1.3)';ctx.drawImage(art.rattler,-width/2,-height/2,width,height);ctx.filter='none';
 // Rear engine exhaust grows when Cobra Commander engages afterburners.
 const exhaust=hp<.3?'launcher':'rifle';drawFlame(ctx,width*.39,-height*.16,-1,exhaust,time);drawFlame(ctx,width*.26,-height*.32,-1,exhaust,time+.04);ctx.restore();
}
export function drawSiegeProjectiles(ctx,enc,camera=0,ground=false){
 for(const p of enc.projectiles){
  const point=ground?projectPoint(p.x,p.y,p.lane??650,camera):{x:p.x-camera,y:p.y,scale:1},x=point.x,past=ground?projectPoint(p.x-p.vx*.02,p.y-p.vy*.02,(p.lane??650)-(p.vlane||0)*.02,camera):{x:p.x-p.vx*.02-camera,y:p.y-p.vy*.02},angle=Math.atan2(point.y-past.y,point.x-past.x),friendly=p.team==='friendly';
  if(p.kind==='missile'){
   ctx.save();ctx.translate(x,point.y);ctx.rotate(angle);ctx.scale(point.scale,point.scale);ctx.globalAlpha=.32;ctx.fillStyle=friendly?'#b8d8a4':'#dd8878';for(let i=1;i<7;i++){ctx.beginPath();ctx.arc(-i*8,Math.sin(p.age*20-i)*2,2+i*.6,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
   ctx.shadowBlur=12;ctx.shadowColor=friendly?'#b4fa36':'#ff5d32';ctx.drawImage(art.missile,-22,-7,46,14);ctx.restore();
  }else{ctx.save();ctx.strokeStyle=friendly?'#e5ff88':'#ff704e';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=10;ctx.lineWidth=(friendly?3:4)*point.scale;ctx.beginPath();ctx.moveTo(x,point.y);ctx.lineTo(x-Math.cos(angle)*10*point.scale,point.y-Math.sin(angle)*10*point.scale);ctx.stroke();ctx.restore();}
 }
 for(const effect of enc.effects){
  if(effect.size>=40&&hasCombustion())continue;
  const progress=1-effect.life/effect.max,alpha=Math.max(0,effect.life/effect.max),point=ground?projectPoint(effect.x,effect.y,effect.ground??650,camera):{x:effect.x-camera,y:effect.y,scale:1},size=effect.size*(.4+progress*.8)*point.scale,x=point.x;
  ctx.save();ctx.globalAlpha=alpha;const g=ctx.createRadialGradient(x,point.y,0,x,point.y,size);g.addColorStop(0,effect.color==='lime'?'#f1ffb0':'#fff1b1');g.addColorStop(.25,effect.color==='lime'?'#b4fa36':'#ffb842');g.addColorStop(1,'rgba(255,70,20,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,point.y,size,0,Math.PI*2);ctx.fill();ctx.restore();
 }
}
export function drawAirBattle(ctx,enc,time,crew=[],blasts=[]){
 const c=enc.craft,r=enc.rattler,layers=[];
 const launch=enc.phase==='launching',zoom=launch?enc.pullback:1;
 const width=parkedWidth+(widths.tomahawk-parkedWidth)*zoom;
 if(launch)drawRotorWash(ctx,c.x,650,width,time,1-zoom);
 addDestruction(ctx,layers,blasts);
 if(r.hp>0)layers.push({lane:r.lane??650,order:2,draw:()=>{const p=projectPoint(r.x,r.y,r.lane??650);ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha*=zoom;ctx.scale(-(r.dir||-1)*p.scale,p.scale);ctx.translate(5*recoilPose(r).kick,0);drawRattler(ctx,0,0,{width:widths.rattler,time,hp:r.hp/r.max,hit:r.hitTime>.075,tilt:Math.cos(enc.time*.9)*.055});if(r.muzzleTime>0)drawFlame(ctx,-port.jetX,port.jetY,-1,'minigun',time);ctx.restore();}});
 if(c.hp>0)layers.push({lane:c.lane??650,order:2,draw:()=>{const p=projectPoint(c.x,c.y,c.lane??650),floor=projectPoint(c.x,c.lane??650,c.lane??650);ctx.save();ctx.globalAlpha=c.deathAlpha??1;ctx.fillStyle='rgba(0,0,0,.14)';ctx.beginPath();ctx.ellipse(floor.x,floor.y,width*.4*p.scale,18*p.scale,0,0,Math.PI*2);ctx.fill();ctx.translate(p.x,p.y);ctx.scale((c.dir||1)*p.scale,p.scale);ctx.translate(-5*recoilPose(c).kick,0);drawCraft(ctx,0,0,{width,steps:Math.max(0,1-zoom*4),time,tilt:c.vy/285*.07+(c.crashAngle||0),flash:c.damage>0,crew});if(c.protection>0){ctx.strokeStyle='rgba(180,250,54,.4)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,246,105,0,0,Math.PI*2);ctx.stroke();}if(c.gunCooldown>.025)drawFlame(ctx,port.gunX,port.gunY,1,'minigun',time);if(c.missileCooldown>1.0||c.salvoFlash>0)drawFlame(ctx,port.podX,port.podY,1,'launcher',time);ctx.restore();}});
 for(const p of enc.projectiles)layers.push({lane:p.lane??650,order:3,draw:()=>drawSiegeProjectiles(ctx,{projectiles:[p],effects:[]},0,true)});
 for(const e of enc.effects)layers.push({lane:e.ground??650,order:4,draw:()=>drawSiegeProjectiles(ctx,{projectiles:[],effects:[e]},0,true)});
 for(const e of enc.comics||[])layers.push({lane:e.ground??650,order:5,draw:()=>drawComicImpacts(ctx,[e])});
 for(const layer of depthOrder(layers))layer.draw();
 if(r.lockTime>0&&r.lockTarget){
  const t=r.lockTarget,p=projectPoint(t.x,t.y,t.lane);
  ctx.save();ctx.fillStyle='#ffce78';ctx.shadowColor='#130808';ctx.shadowBlur=5;
  ctx.font='800 18px "Barlow Condensed"';ctx.textAlign='right';
  ctx.fillText('MISSILE VOLLEY',p.x,p.y-17);
  for(let i=0;i<4;i++){
   ctx.globalAlpha=.5+.5*Math.cos(14*time+i);
   ctx.fillText('◀',p.x-i*32,p.y+6);
  }
  ctx.restore();
 }
}
