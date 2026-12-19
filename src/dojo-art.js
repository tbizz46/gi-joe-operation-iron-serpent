import {drawFieldPose,registerFighter} from './fighting-stance.js';
import {figureCells} from './sprite-cells.js';
import {assetURL} from './asset-url.js';
import {projectPoint} from './depth.js';
import {instructor} from './instructor.js';
import {drawGuard,drawMelee} from './melee-art.js';
const sheet=new Image();
sheet.src=assetURL('dojo-fighter.webp');
let poses;
export const dojoReady=sheet.decode().then(()=>{poses=figureCells(sheet,4,4,true);registerFighter(poses[0],'dojo');});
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
export function drawFighter(c,a,sprite,x,y,h,dir){
 if((a.hero||sprite===3||a.dojoGuard)&&!a.melee&&drawFieldPose(c,null,x,y,h,dir,a.death?{...a,ground:projectPoint(a.x,a.ground,a.ground).y}:a,false,true))return;
 c.save();c.translate(x,y);c.scale(dir,1);
 const m=a.melee,p=m?Math.min(.999,m.time/m.duration):0;
 const flip=a.flipTime>0||a.rollTime>0;
 if(a.death){c.globalAlpha=a.death.opacity;c.rotate(a.death.angle);}
 else if(flip){c.translate(0,-h*.34);c.rotate(6.283*(1-(a.flipTime>0?a.flipTime/a.flipDuration:a.rollTime/.55)));c.translate(0,h*.34);}
 if(a.hitTime>.14)c.filter='brightness(2)';
 if(a.dojoGuard&&!(a.hitTime>.14))c.filter='brightness(.65) sepia(1) hue-rotate(160deg) saturate(2)';
 if(sprite===3||sprite===34||a.dojoGuard){
  const n=m?Math.floor(p*4):0;
  const i=m?(m.kind==='kick'?4:0)+n:flip?14:a.duck?12:a.air>10?13:a.run>.1?8+Math.floor(a.stride||0)%4:0;
  const im=sprite!==34?poses[i]:instructor.fight[m?.kind==='kick'?[0,3,3,0][n]:[0,1,2,1][n]];
  const height=h*(flip||a.duck?.66:i===13?.75:1),w=height*im.width/im.height;
  c.drawImage(im,-w*([2,5,6,13].includes(i)?.33:.45),-height,w,height);
 }else{
  const size=h*(flip||a.duck?.68:1);
  if(m)drawMelee(c,null,sprite,0,0,size,1,a);else drawGuard(c,sprite,size,a.stride||0,a.run||0);
 }
 c.restore();
}
