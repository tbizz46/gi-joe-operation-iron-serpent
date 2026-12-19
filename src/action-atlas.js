import {inkFrame} from './ink.js';
import {drawRunPose} from './run-atlas.js';
import {assetURL} from './asset-url.js';
import {flipProgress} from './enemy-motion.js';
const atlases=[],samples={};
export const actionAtlasStatus=()=>({ready:Array.from({length:23},(_,i)=>i).every(i=>!!atlases[i]),samples:Object.fromEntries(Object.entries(samples).map(([i,s])=>[i,{...s}]))});
export const actionAtlasReady=Promise.all(Array.from({length:23},(_,i)=>i).map(index=>new Promise((resolve,reject)=>{
 const image=new Image();image.onerror=reject;image.onload=()=>{
  const frames=[];
  for(let frame=0;frame<8;frame++){
   const left=Math.round(frame%4*image.naturalWidth/4),right=Math.round((frame%4+1)*image.naturalWidth/4),top=Math.round(Math.floor(frame/4)*image.naturalHeight/2),bottom=Math.round((Math.floor(frame/4)+1)*image.naturalHeight/2);
   const canvas=document.createElement('canvas');canvas.width=right-left;canvas.height=bottom-top;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,left,top,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);let minX=canvas.width,maxX=0,minY=canvas.height,maxY=0;
   for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
    const p=(y*canvas.width+x)*4;pixels.data[p+3]=pixels.data[p+3]>=220?255:0;
    if(pixels.data[p+3]){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
   }
   ctx.putImageData(pixels,0,0);inkFrame(canvas);frames.push({canvas,minX,maxX,minY,maxY});
  }
  atlases[index]={frames,referenceHeight:Math.max(...frames.map(f=>f.maxY-f.minY))};resolve();
 };image.src=(index===2||index===5||index>=6)?assetURL(`run${index}.png`):assetURL(`action${index}.png`);
})));
export function recordFlip(index,progress){
 samples[index]={frame:Math.floor(progress*8),flipping:true,calls:(samples[index]?.calls||0)+1};
}
export function drawActionPose(ctx,index,x,y,height,dir,motion,flash){
 if(index>=24){
  const flip=(motion.flipTime||0)>0,roll=(motion.rollTime||0)>0;
  if(!flip&&!roll&&!motion.duck)return false;
  const progress=flip?flipProgress(motion):roll?1-motion.rollTime/.55:0;
  ctx.save();ctx.translate(x,y);if(flip||roll){ctx.translate(0,-height*.32);ctx.rotate(progress*Math.PI*2*dir);ctx.translate(0,height*.32);}
  const drawn=drawRunPose(ctx,index,0,0,height*.68,dir,{...motion,air:0,pose:{duration:1,cycle:progress}},flash);ctx.restore();return drawn;
 }
 const atlas=atlases[index];if(!atlas)return false;
 const flipping=(motion.flipTime||0)>0;
 const rolling=(motion.rollTime||0)>0;
 if(!flipping&&!rolling&&!motion.duck)return false;
 const progress=flipping?flipProgress(motion):rolling?Math.max(0,Math.min(.999,1-motion.rollTime/.55)):0;
 const compact=index===2||index===5||index>=6;
 const frame=compact?((rolling||flipping)?[3,2,1,6,7,3][Math.floor(progress*6)]:3):(rolling||flipping)?[2,3,4,5,6,7][Math.floor(progress*6)]:0;
 samples[index]={frame,flipping,calls:(samples[index]?.calls||0)+1};
 const sprite=atlas.frames[frame],scale=height*(compact?.67:(rolling||flipping)?.6:.55)/atlas.referenceHeight;
 const anchor=(sprite.minX+sprite.maxX)/2;
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);if(compact&&(rolling||flipping)){ctx.translate(0,-height*.34);ctx.rotate(progress*Math.PI*2);ctx.translate(0,height*.34);}ctx.globalAlpha=flash?.5:1;
 ctx.drawImage(sprite.canvas,-anchor*scale,-sprite.maxY*scale,sprite.canvas.width*scale,sprite.canvas.height*scale);ctx.restore();return true;
}
