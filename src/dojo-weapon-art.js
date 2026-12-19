import {projectPoint} from './depth.js';

function shuriken(c,enemy){
 const edge=enemy?'#ffb186':'#b7fbff';
 c.lineJoin='round';
 for(let i=0;i<4;i++){
  c.rotate(Math.PI/2);
  c.beginPath();c.moveTo(-6,-4);c.lineTo(3,-20);c.lineTo(6,1);c.lineTo(0,6);c.closePath();
  c.lineWidth=3;c.strokeStyle='#0e192a';c.stroke();c.fillStyle='#63748c';c.fill();
  c.beginPath();c.moveTo(-6,-4);c.lineTo(3,-20);c.lineTo(0,0);c.fillStyle=edge;c.fill();
 }
 c.fillStyle='#0c1223';c.strokeStyle='white';c.lineWidth=1.7;
 c.beginPath();c.arc(0,0,3.5,0,Math.PI*2);c.fill();c.stroke();
}

export function drawStarFlight(c,star,camera){
 const p=projectPoint(star.x,star.y,star.lane,camera);
 c.save();c.translate(p.x,p.y);c.scale(Math.sign(star.vx),1);
 const streak=c.createLinearGradient(-65,0,0,0);
 streak.addColorStop(0,'transparent');streak.addColorStop(1,star.enemy?'#ff743b':'#74fbff');
 c.fillStyle=streak;
 for(const y of [-8,0,8])c.fillRect(y?-45:-65,y,y?42:60,2);
 c.rotate(star.age*24);shuriken(c,star.enemy);c.restore();
}

const clamp=x=>Math.max(0,Math.min(1,x));
export function drawHeldWeapon(c,move){
 if(move.kind==='star'){
  if(!move.resolved){c.translate(12,-5);shuriken(c,move.enemy);}
  return;
 }
 if(move.kind!=='sword')return;
 const t=move.time-move.impact;
 const swing=clamp((t+.19)/.34);
 const angle=-1.42+2.17*swing*swing*(3-2*swing)-.89*clamp((t-.16)/.23);
 c.rotate(angle);
 if(swing>0&&swing<1){
  c.save();c.globalAlpha*=Math.sin(swing*Math.PI);
  const trail=c.createRadialGradient(0,0,44,0,0,137);
  trail.addColorStop(0,'transparent');trail.addColorStop(.89,move.enemy?'#ff794887':'#60dcff89');trail.addColorStop(1,'white');
  c.fillStyle=trail;
  c.beginPath();c.arc(0,0,135,-1.35*swing,-.06);
  c.quadraticCurveTo(30,6,0,0);c.fill();
  c.beginPath();c.arc(0,0,140,-1.66*swing,-.2);c.strokeStyle='white';c.lineWidth=2;c.stroke();c.restore();
 }
 // Leave the clenched hand visible between the pommel and the guard.
 c.fillStyle='#171223';c.fillRect(-25,-5,18,10);
 c.fillStyle='#f2b852';c.fillRect(-26,-6,4,12);c.fillRect(-17,-5,2,10);
 c.beginPath();c.moveTo(11,-4);c.quadraticCurveTo(93,-3,136,-14);
 c.quadraticCurveTo(126,2,83,4);c.lineTo(11,6);c.closePath();
 c.strokeStyle='#10192c';c.lineWidth=4;c.stroke();c.fillStyle='#95b6d8';c.fill();
 c.beginPath();c.moveTo(12,4);c.quadraticCurveTo(116,3,134,-12);c.lineWidth=3;c.strokeStyle='white';c.stroke();
 c.beginPath();c.ellipse(11,0,4,15,0,0,Math.PI*2);c.strokeStyle='#231625';c.stroke();c.fillStyle='#ffc756';c.fill();
}
