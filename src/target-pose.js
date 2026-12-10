import {projectPoint} from './depth.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Shoulders swivel above a fixed hip; legs keep the authored run cadence.
export function aimPose(actor){
 if(!actor.aim||actor.vehicle||actor.mounted||actor.death)return {angle:0,head:0,turn:1};
 const from=projectPoint(actor.x,actor.y-104,actor.worldGround??actor.ground),to=projectPoint(actor.aim.x,actor.aim.y,actor.aim.ground);
 const dx=Math.abs(to.x-from.x),angle=clamp(Math.atan2(to.y-from.y,Math.max(110,dx)),-.32,.32);
 return {angle,head:angle*.32,turn:1-Math.min(.1,Math.abs((actor.aim.ground??650)-(actor.worldGround??actor.ground??650))/1800)};
}
export function drawAimedSprite(c,image,sx,sy,width,height,motion={}){
 const pose=aimPose(motion);if(!motion.aim||motion.vehicle||motion.duck||motion.rollTime||motion.flipTime){c.drawImage(image,sx,sy,width,height);return;}
 const hipY=sy+height*.51,hipX=0;
 c.save();c.beginPath();c.rect(sx-10,hipY-1,width+20,height*.53+10);c.clip();if(motion.moveDir&&motion.run>.03&&motion.moveDir!==(motion.dir||1))c.scale(-1,1);c.drawImage(image,sx,sy,width,height);c.restore();
 c.save();c.translate(hipX,hipY);c.rotate(pose.angle);c.scale(pose.turn,1);c.translate(-hipX,-hipY);
 c.beginPath();c.rect(sx-10,sy-10,width+20,height*.515+11);c.clip();c.drawImage(image,sx,sy,width,height);c.restore();
}
