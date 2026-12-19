import {projectPoint,projectGround} from './depth.js';

// Prepaint at high resolution. The world transform rotates the entire
// assembly, while the contact shadow stays directly below it.
const sprites={};
function grenadeSprite(shell){
 const key=shell?'round':'frag';
 if(sprites[key])return sprites[key];
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=120;
 const c=canvas.getContext('2d');
 c.translate(60,60);c.scale(3,3);c.lineJoin='round';
 const box=(x,y,w,h,r,color,edge='#10151a',line=1.5)=>{
  c.fillStyle=color;c.strokeStyle=edge;c.lineWidth=line;
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.stroke();
 };
 const metal=c.createLinearGradient(0,-7,0,7);
 ['#362b16','#fee99b','#aa6a22','#4d351d'].forEach((v,i)=>metal.addColorStop(i/3,v));
 if(shell){
  box(-13,-6,19,12,2,metal);
  box(-14,-7,3,14,1,metal);
  box(0,-6,13,12,[1,6,6,1],'#607249');
  box(0,-6,4,12,1,metal);
  box(5,-4,5,1,1,'#d3dfac','#d3dfac',.4);
 }else{
  box(-4,-15,9,9,2,metal);
  const body=c.createRadialGradient(-4,-4,1,0,2,14);
  body.addColorStop(0,'#bdc891');body.addColorStop(.44,'#73804b');
  body.addColorStop(.84,'#384326');body.addColorStop(1,'#151d1c');
  c.beginPath();c.moveTo(-5,-10);c.bezierCurveTo(-13,-7,-13,9,-6,12);
  c.quadraticCurveTo(0,15,6,12);c.bezierCurveTo(13,9,13,-7,5,-10);c.closePath();
  c.fillStyle=body;c.strokeStyle='#0c1313';c.lineWidth=2;c.fill();c.stroke();
  c.save();c.clip();
  for(const x of [-5,1,6]){
   c.beginPath();c.moveTo(x,-10);c.quadraticCurveTo(x*1.65,2,x,14);
   c.strokeStyle='#151f19ac';c.lineWidth=1.15;c.stroke();
  }
  for(const y of [-7,-1,5,10]){
   c.beginPath();c.moveTo(-12,y-1);c.quadraticCurveTo(0,y+2,12,y-1);
   c.strokeStyle=y===-7?'#f7c761':'#111a16db';c.lineWidth=y===-7?2.6:1.4;c.stroke();
   c.translate(0,1);c.strokeStyle='#eef3a76b';c.lineWidth=.65;c.stroke();c.translate(0,-1);
  }
  c.restore();
  // Fuse collar and bent steel lever.
  c.beginPath();c.moveTo(-5,-14);c.lineTo(6,-14);c.lineTo(12,-6);c.lineTo(14,5);
  c.lineWidth=4;c.strokeStyle='#11191b';c.stroke();
  c.lineWidth=2.1;c.strokeStyle='#c3cfd2';c.stroke();
  c.fillStyle='#fdf2bd';c.fillRect(-4,-16,6,2);
 }
 sprites[key]=canvas;return canvas;
}
export function drawGrenade(c,b,camera,shell=false){
 const p=projectPoint(b.x,b.y,b.lane,camera);
 const floor=projectGround(b.lane),height=Math.max(0,floor-p.y);
 const shade=1/(1+height/105);
 c.save();c.fillStyle='rgba(5,5,10,'+(.67*shade)+')';
 c.beginPath();c.ellipse(p.x,floor,10+8*shade,3+2*shade,0,0,2*Math.PI);c.fill();
 c.translate(p.x,p.y);c.rotate(shell?Math.atan2(b.vy,b.vx):b.angle);
 const size=shell?31:36;
 c.drawImage(grenadeSprite(shell),-size/2,-size/2,size,size);
 if(!shell&&b.life<.42){
  c.translate(-1,-13);
  const glow=c.createRadialGradient(0,0,0,0,0,10);
  glow.addColorStop(0,'#fffaca');glow.addColorStop(.32,'#ff9526');glow.addColorStop(1,'#f44b0700');
  c.globalAlpha*=.72+.28*Math.cos(b.life*55);
  c.fillStyle=glow;c.fillRect(-10,-10,20,20);
 }
 c.restore();
}
