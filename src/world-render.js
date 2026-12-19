import {drawGrenade} from './grenade-art.js';
import {drawHealthPouch} from './medical-art.js';
import {drawOrganicProjectile} from './biological-art.js';
import {projectPoint} from './depth.js';
import {drawRocket} from './combat-fx.js';
import {WEAPONS} from './arsenal.js';
export function drawWorldBullet(c,b,camera){
 if(b.weapon==='bolt'||b.weapon==='javelin'){
  const p=projectPoint(b.x,b.y,b.lane,camera),spear=b.weapon==='javelin';
  c.save();c.translate(p.x,p.y);c.scale(Math.sign(b.vx),1);
  c.fillStyle=spear?'#dbe6ef':'#ffa525';c.fillRect(spear?-105:-46,-2,spear?105:46,4);
  c.beginPath();c.moveTo(15,0);c.lineTo(0,-7);c.lineTo(0,7);c.fill();c.restore();return;
 }
 if(b.bio){drawOrganicProjectile(c,b,camera);return;}
 if(b.grenade){drawGrenade(c,b,camera,true);return;}
 if(b.rocket){drawRocket(c,b,camera);return;}
 const p=projectPoint(b.x,b.y,b.lane,camera),past=projectPoint(b.x-b.vx*.02,b.y-(b.vy||0)*.02,b.lane-(b.vlane||0)*.02,camera),dx=p.x-past.x,dy=p.y-past.y,length=Math.hypot(dx,dy)||1;
 c.save();c.strokeStyle=b.enemy?'#ff7557':'#ffdb76';c.lineWidth=(b.enemy?3:2)*p.scale;c.shadowBlur=4*p.scale;c.shadowColor=c.strokeStyle;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-dx/length*9*p.scale,p.y-dy/length*9*p.scale);c.stroke();c.restore();
}
export function drawWorldPickup(c,d,sprites,camera,clock){
 const p=projectPoint(d.x,d.ground,d.ground,camera);if(p.x< -120||p.x>1560)return;
 const def=d.kind==='health'?{name:'HEALTH +35'}:d.kind==='ammo'?{art:0,name:'AMMO'}:WEAPONS[d.kind];
 c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale);c.fillStyle='#0006';c.beginPath();c.ellipse(0,0,46,8,0,0,Math.PI*2);c.fill();c.translate(0,-5);
 c.shadowColor='#b4fa36';c.shadowBlur=9;c.strokeStyle='#b4fa3688';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,53,10,0,0,Math.PI*2);c.stroke();
 if(d.kind==='health')drawHealthPouch(c,0,9,1);else if(sprites[def.art])c.drawImage(sprites[def.art],d.kind==='ammo'?-13:-45,-20,d.kind==='ammo'?26:90,25);c.shadowBlur=0;c.fillStyle='#d9ff93';c.font='800 13px "Barlow Condensed"';c.textAlign='center';c.fillText(def.name,0,d.kind==='health'?-40:-30);c.restore();
}
export function drawWorldBomb(c,b,camera){drawGrenade(c,b,camera);}
export function drawWorldParticle(c,p,camera){const point=projectPoint(p.x,p.y,p.ground??650,camera);c.save();c.globalAlpha=Math.max(0,p.life/.8);c.fillStyle=p.color;c.fillRect(point.x,point.y,4*point.scale,4*point.scale);c.restore();}
export function drawWorldCharge(c,charge,camera){
 const p=projectPoint(charge.x,charge.ground,charge.ground,camera);c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale);c.strokeStyle=charge.enemy?'#ff5644':'#b4fa36';c.fillStyle=charge.enemy?'#ff564433':'#b4fa3622';c.lineWidth=2;c.beginPath();c.ellipse(0,0,charge.radius,25,0,0,Math.PI*2);c.fill();c.stroke();c.fillStyle=charge.enemy?'#ffb9a3':'#dfff9b';c.font='800 15px "Barlow Condensed"';c.textAlign='center';c.fillText(charge.enemy?'DANGER · MOVE!':'CHARGE',0,-36);c.restore();
}
