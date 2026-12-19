import {inkFrame} from './ink.js';
import {figureCells} from './sprite-cells.js';
import {assetURL} from './asset-url.js';
import {cleanSprite} from './expanded-art.js';
const kicks={},bosses={},samples={},punches={};let ready=false;
const ids=[0,1,2,6,7,8,9,10,11,12,13,14];
const load=file=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Could not load '+file));im.src=assetURL(file);});
function cell(im,n,columns,rows){const x=Math.round(n%columns*im.width/columns),right=Math.round((n%columns+1)*im.width/columns),y=Math.round(Math.floor(n/columns)*im.height/rows),bottom=Math.round((Math.floor(n/columns)+1)*im.height/rows);return cleanSprite(im,x,y,right-x,bottom-y);}
export const meleeArtReady=Promise.all([load('hero-kick.png'),load('melee21.png'),load('melee22.png'),load('punch-a.png'),load('punch-b.png'),load('punch-c.png')]).then(([heroes,p,n,...sheets])=>{ids.forEach((id,i)=>kicks[id]=cell(heroes,i,4,3));for(const [id,im]of [[21,p],[22,n]])bosses[id]=Array.from({length:8},(_,i)=>cell(im,i,4,2));sheets.forEach((im,sheet)=>{const cells=figureCells(im,4,4);for(const im of cells){const pixels=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let left=im.width,right=0;for(let y=4;y<im.height*.18;y++)for(let x=0;x<im.width;x++)if(pixels[(y*im.width+x)*4+3]>220){left=Math.min(left,x);right=Math.max(right,x);}im.headCenter=(left+right)/2;}for(let row=0;row<4;row++)punches[ids[sheet*4+row]]=cells.slice(row*4,row*4+4);});
 for (const frame of [...Object.values(kicks), ...Object.values(bosses).flat(), ...Object.values(punches).flat()]) inkFrame(frame);
 ready=true;});
export const meleeArtStatus=()=>({ready,samples:Object.fromEntries(Object.entries(samples).map(([i,s])=>[i,{...s}]))});
// The kick sheet has one fully extended pose per operative. Hinge the
// lower leg at the knee pad, keeping the boot and shin rigid together.
function drawKick(c,index,h,p,finishing){
 if(p<.12||p>.89){drawGuard(c,index,h,0,0);return;}
 const im=kicks[index],w=im.width*h/im.height;
 const kneeX=w*.605,kneeY=h*.457,r=h*.056;
 const t=Math.min(1,(p-.12)/.39,(.89-p)/.34);
 const extension=t*t*(3-2*t),angle=(1-extension)*1.67;
 const anchor=w*.27;
 c.save();c.translate(-anchor,-h);
 // The rounded overlap conceals the joint as the shin unfolds.
 c.save();c.beginPath();c.rect(0,0,kneeX+1,h);
 c.moveTo(kneeX+r,kneeY);c.arc(kneeX,kneeY,r,0,Math.PI*2);
 c.clip();c.drawImage(im,0,0,w,h);c.restore();
 c.save();c.translate(kneeX,kneeY);c.rotate(angle);c.translate(-kneeX,-kneeY);
 c.beginPath();c.rect(kneeX-1,0,w-kneeX+1,h);
 c.moveTo(kneeX+r,kneeY);c.arc(kneeX,kneeY,r,0,Math.PI*2);
 c.clip();c.drawImage(im,0,0,w,h);c.restore();
 if(finishing&&p>.26&&p<.59){
  c.lineCap='round';c.lineWidth=2;
  for(let i=0;i<3;i++){
   c.beginPath();c.strokeStyle='rgba(255,223,143,'+(.72-i*.18)+')';
   c.arc(kneeX,kneeY,(w-kneeX)*(1.02-i*.09),angle-.09,angle+.32+i*.16);
   c.stroke();
  }
 }
 c.restore();
}
export const guardFrame=(index,frame=0)=>punches[index]?.[frame];
export function drawGuard(c,index,h,phase,run){
 const im=punches[index][0],s=h/im.height;
 const bob=run*Math.abs(Math.sin(phase))*h*.048;
 c.drawImage(im,-im.headCenter*s,-h-bob,im.width*s,h);
}
export function drawMelee(c,original,index,x,y,height,dir,motion){
 const a=motion.melee;if(!a||!ready)return false;const progress=Math.min(.999,a.time/a.duration),kick=a.kind==='kick';samples[index]={kind:a.kind,progress,calls:(samples[index]?.calls||0)+1};
 c.save();c.translate(x,y);c.scale(dir,1);c.translate(Math.sin(progress*Math.PI)*height*.07,0);
 if(bosses[index]){const frame=(kick?4:0)+Math.min(3,Math.floor(progress*4)),im=bosses[index][frame],reference=Math.max(...bosses[index].map(p=>p.height)),scale=height/reference;c.drawImage(im,-im.width*.38*scale,-im.height*scale,im.width*scale,im.height*scale);}
 else if(kick&&kicks[index])drawKick(c,index,height,progress,motion.combo&&motion.combo.step===motion.combo.pattern.length-1);
 else if(punches[index]){
  const frames=punches[index],frame=Math.min(3,Math.floor(progress*4)),im=frames[frame],scale=height/Math.max(...frames.map(f=>f.height));
  // Register by head centre so the fist can extend without shifting the body.
  c.drawImage(im,-im.headCenter*scale,-im.height*scale,im.width*scale,im.height*scale);samples[index].frame=frame;
 }else{
  const w=height*original.width/original.height;c.rotate(Math.sin(progress*Math.PI)*(kick?-.15:.1));c.drawImage(original,-w*.45+Math.sin(progress*Math.PI)*height*.08,-height,w,height);
  if(kick){c.strokeStyle='#3c4937';c.lineWidth=height*.13;c.lineCap='round';c.beginPath();c.moveTo(0,-height*.43);c.lineTo(Math.sin(progress*Math.PI)*height*.65,-height*.34);c.stroke();}
 }
 c.restore();return true;
}
