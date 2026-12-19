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

export function drawHeldWeapon(c,move){
 if(move.kind==='star'&&!move.resolved){
  c.translate(12,-5);
  shuriken(c,move.enemy);
 }
}
