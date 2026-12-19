import {mountPose,smooth} from './mount-motion.js';
import {drawBoardingLeg} from './fighting-stance.js';
import {drawSeatedCrew,seatProfile} from './vehicle-crew.js';

// Use the door from the painted jeep itself. The hinge stays by the
// windscreen, and the footwell is exposed as the door swings out.
function doorPath(c){
 c.beginPath();c.moveTo(-63,-108);c.lineTo(26,-108);
 c.lineTo(21,-59);c.lineTo(-51,-59);c.closePath();
}
function jeepDoor(c,im,w,h,open){
 c.save();c.translate(26,-108);c.transform(1-open*.85,-open*.26,0,1,0,0);
 c.translate(-26,108);doorPath(c);c.clip();c.drawImage(im,-w/2,-h,w,h);
 c.strokeStyle='#273327';c.lineWidth=5;c.stroke();c.restore();
}
function stepShadow(c,leg){
 const {x,y}=leg.ankle;
 if(y< -40)return;
 c.save();c.globalAlpha*=smooth((y+40)/26);
 c.fillStyle='#09070470';c.beginPath();c.ellipse(x+6,1,24,5,0,0,Math.PI*2);c.fill();c.restore();
}

export function drawMount(c,im,w,h,type,id,t){
 const p=mountPose(type,t),seat=seatProfile(type,h);
 const rim=seat.front??-98;
 if(p.door){
  c.save();doorPath(c);c.clip();
  c.fillStyle='#181e1c';c.fillRect(-66,-109,94,52);
  c.fillStyle='#373c31';c.fillRect(-60,-73,90,8);
  c.fillStyle='#77725c';c.fillRect(-60,-64,90,4);c.restore();
 }
 stepShadow(c,p.far);stepShadow(c,p.near);
 const leg=(i,limb,inside)=>{
  c.save();c.globalAlpha*=1-p.seated**3;
  // Pass the boot over the lip first, then hide it behind the steel.
  if(inside&&!seat.rider){
   c.beginPath();
   if(type==='vamp'){
    c.rect(-260,-400,520,292);
    c.rect(-59,-108,83,44);
   }else c.rect(-260,-400,520,400+rim);
   c.clip();
  }
  drawBoardingLeg(c,id,i,limb);c.restore();
 };
 leg(0,p.far,p.farInside);
 if(seat.rider&&p.farInside)c.drawImage(im,-w/2,-h,w,h);
 leg(1,p.near,p.nearInside);

 // Keep the seated artwork's hands, shoulders and head together. Rotate
 // around its belt as weight transfers between boots and the driver's seat.
 const belt=seat.bottom-seat.height*(seat.rider ? .37 : .35);
 const scale=1+(seat.rider ? .035 : .16)*(1-smooth((t-.25)/.67));
 c.save();c.translate(p.hip.x,p.hip.y);c.rotate(p.pitch);c.scale(scale,scale);
 c.translate(-seat.x,-belt);
 c.beginPath();c.moveTo(seat.x-98,belt-160);c.lineTo(seat.x+150,belt-160);
 c.lineTo(seat.x+150,belt-13);c.lineTo(seat.x+25,belt-13);
 c.lineTo(seat.x+17,belt+10);c.lineTo(seat.x-98,belt+10);c.closePath();c.clip();
 drawSeatedCrew(c,id,seat);c.restore();
 if(p.seated){
  c.save();c.globalAlpha*=p.seated;drawSeatedCrew(c,id,seat);c.restore();
 }
 if(seat.rider){
  // Handlebar in front of both hands, trailing leg behind the saddle.
  c.save();c.beginPath();c.rect(-w*.12,-h*.94,w*.21,h*.13);c.clip();
  c.drawImage(im,-w/2,-h,w,h);c.restore();
 }else if(p.nearInside){
  c.save();c.beginPath();c.rect(-w/2,rim,w,h);
  if(p.door)c.rect(-64,rim,91,-59-rim);
  c.clip('evenodd');c.drawImage(im,-w/2,-h,w,h);c.restore();
 }
 if(p.door)jeepDoor(c,im,w,h,p.door);
}
