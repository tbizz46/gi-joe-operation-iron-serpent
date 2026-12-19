import {inkFrame} from './ink.js';
import {drawAimedSprite} from './target-pose.js';
import {assetURL} from './asset-url.js';
// Full-body painted run frames preserve the original five character designs.
// No body part is stretched, rotated independently, or replaced by a 3D model.
const atlases=[],samples={};
export const runAtlasStatus=()=>({ready:Array.from({length:23},(_,i)=>i).every(i=>!!atlases[i]),frames:8,samples:Object.fromEntries(Object.entries(samples).map(([i,s])=>[i,{...s}])),style:'original-character full-body frames'});
export const runAtlasReady=Promise.all(Array.from({length:23},(_,i)=>i).map(index=>new Promise((resolve,reject)=>{
 const image=new Image();image.onerror=reject;image.onload=()=>{
  const frames=[];
  for(let frame=0;frame<8;frame++){
   const left=Math.round(frame%4*image.naturalWidth/4),right=Math.round((frame%4+1)*image.naturalWidth/4);
   const top=Math.round(Math.floor(frame/4)*image.naturalHeight/2),bottom=Math.round((Math.floor(frame/4)+1)*image.naturalHeight/2);
   const canvas=document.createElement('canvas');canvas.width=right-left;canvas.height=bottom-top;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,left,top,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);let minY=canvas.height,maxY=0;
   for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
    const p=(y*canvas.width+x)*4,a=pixels.data[p+3];pixels.data[p+3]=a<220?0:255;
    if(pixels.data[p+3]>220){minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
   }
   // Register each frame by the head rather than its changing foot position.
   // This holds the rifle-carrying torso steady through the entire stride.
   let headFront=0;
   for(let y=minY;y<Math.min(canvas.height,minY+canvas.height*.16);y++)for(let x=0;x<canvas.width;x++)if((index<21||x>canvas.width*.35&&x<canvas.width*.8)&&pixels.data[(y*canvas.width+x)*4+3]>240)headFront=Math.max(headFront,x);
   ctx.putImageData(pixels,0,0);inkFrame(canvas);frames.push({canvas,minY,maxY,headFront:headFront||canvas.width*.6});
  }
  const height=Math.max(...frames.map(frame=>frame.maxY-frame.minY));
  atlases[index]={frames,height};resolve();
 };image.src=assetURL(`run${index}.png`);
})));
// Register the four authored run cells for each new Crimson Tower character.
export function registerRunFrames(index,canvases){
 const frames=canvases.map(canvas=>{
  inkFrame(canvas);
  const c=canvas.getContext('2d',{willReadFrequently:true}),pixels=c.getImageData(0,0,canvas.width,canvas.height);let minY=canvas.height,maxY=0,headFront=0;
  for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)if(pixels.data[(y*canvas.width+x)*4+3]>220){minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  for(let y=minY;y<Math.min(canvas.height,minY+canvas.height*.16);y++)for(let x=0;x<canvas.width;x++)if(pixels.data[(y*canvas.width+x)*4+3]>220)headFront=Math.max(headFront,x);
  return {canvas,minY,maxY,headFront:headFront||canvas.width*.6};
 });
 atlases[index]={frames,height:Math.max(...frames.map(f=>f.maxY-f.minY))};
}
export function recordStride(index,phase){
 samples[index]={frame:Math.floor(phase*8)%8,calls:(samples[index]?.calls||0)+1};
}
export function drawRunPose(ctx,index,x,y,height,dir,motion,flash=false,opacity=1){
 const atlas=atlases[index];if(!atlas)return false;
 let frame;
 if((motion.air||0)>1){const velocity=motion.vy||0;frame=velocity< -180?3:velocity<180?2:0;}
 else {const duration=motion.pose?.duration||.7,cycle=motion.pose?.cycle??(motion.clock||0)*.92;let phase=((cycle/duration)%1+1)%1;frame=Math.floor(phase*atlas.frames.length)%atlas.frames.length;}
 samples[index]={frame,calls:(samples[index]?.calls||0)+1};
 const sprite=atlas.frames[frame],scale=height/atlas.height,landing=motion.landing||0;
 ctx.save();ctx.translate(x,y);ctx.scale(dir*(1+landing*.035),1-landing*.08);ctx.globalAlpha=opacity*(flash?.5:1);
 drawAimedSprite(ctx,sprite.canvas,-sprite.headFront*scale+height*.075,-height-sprite.minY*scale,sprite.canvas.width*scale,sprite.canvas.height*scale,motion);ctx.restore();return true;
}
