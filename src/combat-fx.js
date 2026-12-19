import {hasCombustion} from './destruction-art.js';
import {projectPoint} from './depth.js';
import {assetURL} from './asset-url.js';
// Hand-painted muzzle/exhaust/impact sprites, with code-native comic lettering.
const art=[];let ready=false;
export const combatFXReady=new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{
 for(let i=0;i<6;i++){const sx=Math.round(i%3*image.width/3),ex=Math.round((i%3+1)*image.width/3),sy=Math.round(Math.floor(i/3)*image.height/2),ey=Math.round((Math.floor(i/3)+1)*image.height/2);const c=document.createElement('canvas');c.width=ex-sx;c.height=ey-sy;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,sx,sy,c.width,c.height,0,0,c.width,c.height);const pixels=ctx.getImageData(0,0,c.width,c.height);let x0=c.width,x1=0,y0=c.height,y1=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4;pixels.data[k+3]=pixels.data[k+3]>=200?255:0;if(pixels.data[k+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}ctx.putImageData(pixels,0,0);const cut=document.createElement('canvas');cut.width=x1-x0+1;cut.height=y1-y0+1;cut.getContext('2d').drawImage(c,-x0,-y0);art.push(cut);}ready=true;resolve();};image.onerror=reject;image.src=assetURL('combat-fx.png');});
export const combatFXStatus=()=>({ready});
export {GUN_GEOMETRY,registerShot,registerHit,tickCombatPose,gunMuzzle,createGunshot,newComicImpact} from './combat-feedback.js';
import {GUN_GEOMETRY} from './combat-feedback.js';
export function drawFlame(ctx,x,y,dir=1,kind='rifle',time=0,scale=1,angle=0){if(!ready)return;const g=GUN_GEOMETRY[kind]||GUN_GEOMETRY.rifle;ctx.save();ctx.translate(x,y);ctx.scale(dir*scale,(Math.sin(time*120)>.1?.94:1.08)*scale);ctx.rotate(angle);ctx.globalCompositeOperation='source-over';ctx.drawImage(art[g.frame],kind==='launcher'?-g.width*.9:-4,-g.height/2,g.width,g.height);ctx.restore();}
export function drawRocket(ctx,rocket,camera=0){const point=projectPoint(rocket.x,rocket.y,rocket.lane??650,camera);ctx.save();ctx.translate(point.x,point.y);const past=projectPoint(rocket.x-rocket.vx*.02,rocket.y-(rocket.vy||0)*.02,(rocket.lane??650)-(rocket.vlane||0)*.02,camera);ctx.rotate(Math.atan2(point.y-past.y,point.x-past.x));ctx.scale(point.scale,point.scale);if(ready){ctx.save();ctx.scale(-1,1);ctx.drawImage(art[2],8,-10,46,20);ctx.restore();}ctx.fillStyle='#cbd3cb';ctx.strokeStyle='#1a231d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-17,-5);ctx.lineTo(11,-5);ctx.lineTo(23,0);ctx.lineTo(11,5);ctx.lineTo(-17,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#b94332';ctx.fillRect(4,-4,7,8);ctx.restore();}
export function drawComicImpacts(ctx,impacts,camera=0){if(!ready)return;for(const impact of impacts){
 if(impact.kind==='explosion'&&hasCombustion())continue;
 const progress=1-impact.life/impact.max,p=impact.ground==null?{x:impact.x-camera,y:impact.y,scale:1}:projectPoint(impact.x,impact.y,impact.ground,camera);
 const size=(impact.dojo?58:impact.kind==='explosion'?160:120)*(1+Math.sin(Math.min(1,progress*4)*Math.PI)*.18);
 ctx.save();ctx.translate(p.x,p.y-progress*24*p.scale);ctx.scale(p.scale,p.scale);ctx.rotate(impact.angle);ctx.globalAlpha=Math.min(1,impact.life/.16);ctx.drawImage(art[impact.frame],-size/2,-size/2,size,size);
 ctx.font=`900 italic ${impact.dojo?20:impact.kind==='explosion'?32:30}px "Barlow Condensed"`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle='#141118';ctx.strokeText(impact.word,0,-size*.12);ctx.fillStyle=impact.kind==='metal'?'#e9ffff':'#fff25c';ctx.fillText(impact.word,0,-size*.12);ctx.restore();
 }}
