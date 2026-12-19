import {HIT_DURATION} from './combat-feedback.js';
import {inkFrame} from './ink.js';
import {drawFieldPose,registerFighter,drawFooting} from './fighting-stance.js';
import {figureCells} from './sprite-cells.js';
import {assetURL} from './asset-url.js';
import {projectPoint} from './depth.js';
import {instructor} from './instructor.js';
import {bladeGuard} from './ninja.js';
import {swordArt} from './sword-art.js';
import {guardFrame} from './melee-art.js';
const sheet=new Image();
sheet.src=assetURL('dojo-fighter.webp');
let poses;
export const dojoReady=sheet.decode().then(()=>{poses=figureCells(sheet,4,4,true).map(inkFrame);registerFighter(poses[0],'dojo');});
export function drawSmoke(c,cloud,camera){
 const {x,y,scale}=projectPoint(cloud.x,cloud.ground,cloud.ground,camera);
 const t=cloud.age/.85;
 c.save();c.translate(x,y);c.scale(scale,scale);
 for(let i=0;i<24;i++){
  const px=Math.cos(i*2.4)*(20+t*130),py=-50-i%5*18-t*(70+i%4*28);
  const radius=30+t*58;
  const g=c.createRadialGradient(px,py,1,px,py,radius);
  g.addColorStop(0,i%2?'#d7e6ff':'#8390a9');g.addColorStop(1,'#54628100');
  c.globalAlpha=(1-t)*.95;c.fillStyle=g;c.fillRect(px-radius,py-radius,radius*2,radius*2);
 }
 c.restore();
}
// Fit the painted floor under every playable lane. The rear lane projects
// to y=440, above the original seam at y=490.
export function drawDojo(c,image,w,h){
 const seam=Math.round(image.height*.613),back=Math.round(h*.518);
 c.drawImage(image,0,0,image.width,seam,0,0,w,back);
 c.drawImage(image,0,seam,image.width,image.height-seam,0,back,w,h-back);
}

// Use the painted arms and shoulders from the punch sequence while the
// stance rig keeps both boots and the pelvis in continuous contact.
const upperBodies=new WeakMap();
function punchTorso(frame){
 if(upperBodies.has(frame))return upperBodies.get(frame);
 const w=frame.width,y=Math.round(frame.height*.516);
 const image=document.createElement('canvas');
 image.width=w;image.height=y+Math.round(frame.height*.055);
 const c=image.getContext('2d');
 c.drawImage(frame,0,0);
 // Centre the widest solid run at the belt, excluding loose scarves.
 const row=c.getImageData(0,y,w,1).data;
 let left=0,width=0,x=w/2;
 for(let i=0;i<=w;i++){
  if(row[i*4+3]>100)continue;
  if(i-left>width){width=i-left;x=(i+left)/2;}
  left=i+1;
 }
 // Register the leading glove on each painted torso. The figures
 // have different arm lengths and the ninja has a trailing scarf.
 const data=c.getImageData(0,0,w,y).data;
 let tip=0,tipY=0;
 for(let k=3;k<data.length;k+=4)if(data[k]>128&&(k>>2)%w>tip){
  tip=(k>>2)%w;tipY=Math.floor((k>>2)/w);
 }
 const art={image,x,y,scale:125/y,reach:(tip-x)*125/y,handY:(tipY-y)*125/y};
 upperBodies.set(frame,art);
 return art;
}
export function drawFighter(c,a,sprite,x,y,h,dir,shadow=true){
 const floor=projectPoint(a.x,a.ground,a.ground).y;
 const fighter={...a,dojoStance:true,ground:floor};
 if(!a.death){
  if(a.hitTime>0)fighter.hitPhase=1-a.hitTime/HIT_DURATION;
  const frameAt=n=>sprite===34?instructor.fight[n]:a.hero?guardFrame(sprite,n):poses[n];
  if(bladeGuard(a))fighter.melee={kind:'sword',time:0};
  if(fighter.melee?.kind==='sword'){
   fighter.swordArt=swordArt(a.hero?sprite:'dojo',punchTorso(frameAt(a.hero?0:1)),punchTorso(frameAt(2)));
  }else if(a.melee&&a.melee.kind!=='kick'){
   const {time,impact,duration}=a.melee;
   const reach=Math.min(time/impact,(duration-time)/(duration-impact));
   const frame=reach>.72?2:reach>.24?1:0;
   if(frame)fighter.punchArt=punchTorso(frameAt(frame));
  }
  if(shadow)fighter.bodyPose=drawFooting(c,x,y,h,dir,fighter);
 }
 drawFieldPose(c,null,x,y,h,dir,fighter,false,true);
}
