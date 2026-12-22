import {figureCells} from './sprite-cells.js';
import {registerRunFrames} from './run-atlas.js';
import {assetURL} from './asset-url.js';
const load=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});
export function cleanSprite(source,sx,sy,w,h,trim=true){
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,sx,sy,w,h,0,0,w,h);
 const p=ctx.getImageData(0,0,w,h);let x0=w,y0=h,x1=0,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;p.data[k+3]=p.data[k+3]>=220?255:0;if(p.data[k+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}
 ctx.putImageData(p,0,0);const out=document.createElement('canvas');out.width=trim?x1-x0+9:w;out.height=trim?y1-y0+9:h;out.getContext('2d').drawImage(c,trim?-x0+4:0,trim?-y0+4:0);out.naturalWidth=out.width;out.naturalHeight=out.height;out.complete=true;return out;
}
export async function loadExpandedArtwork(){
 const result={};await Promise.all([6,7,8,9,10,11,12,13,14].map(async i=>{const im=await load(assetURL(`run${i}.png`));result[i]=cleanSprite(im,0,0,Math.round(im.width/4),Math.round(im.height/2));}));
 const villains=await load(assetURL('villains.png'));for(let i=0;i<5;i++){const left=Math.round(i*villains.width/5),right=Math.round((i+1)*villains.width/5);result[15+i]=cleanSprite(villains,left,0,right-left,villains.height);}
 const cobraLa=await load(assetURL('cobra-la-cast.png'));const edges=[0,568,915,1612,cobraLa.width];for(let i=0;i<4;i++){const left=edges[i],right=edges[i+1];result[20+i]=cleanSprite(cobraLa,left,0,right-left,cobraLa.height);}
 const crimson=await load(assetURL('crimson-cast.png'));
 for(let row=0;row<4;row++){
  const frames=Array.from({length:4},(_,col)=>{
   const x=Math.round(col*crimson.width/4),right=Math.round((col+1)*crimson.width/4),y=Math.round(row*crimson.height/4),bottom=Math.round((row+1)*crimson.height/4);
   return cleanSprite(crimson,x,y,right-x,bottom-y,false);
  });
  registerRunFrames(24+row,frames);result[24+row]=cleanSprite(frames[0],0,0,frames[0].width,frames[0].height);
 }
 const escorts=await load(assetURL('cobra-details.png')),cells=figureCells(escorts,4,6);
 for(let row=0;row<6;row++){const frames=cells.slice(row*4,row*4+4);registerRunFrames(28+row,frames);result[28+row]=frames[0];}
 return result;
}
export const portraits=new Map();
export function portraitURL(sprite){if(!sprite?.getContext)return '';if(!portraits.has(sprite)){
 const c=document.createElement('canvas');c.width=160;c.height=160;const ctx=c.getContext('2d');
 // Find the opaque head pixels to center portraits across different atlas sizes.
 const sc=sprite.getContext('2d'),p=sc.getImageData(0,0,sprite.width,sprite.height);let minY=sprite.height,minX=sprite.width,maxX=0;
 for(let y=0;y<Math.min(sprite.height*.16,minY+sprite.height*.07);y++)for(let x=0;x<sprite.width;x++)if(p.data[(y*sprite.width+x)*4+3]>220){minY=Math.min(minY,y);minX=Math.min(minX,x);maxX=Math.max(maxX,x);}
 const size=sprite.height*.31;ctx.drawImage(sprite,(minX+maxX)/2-size*.5,Math.max(0,minY-5),size,size,0,0,160,160);portraits.set(sprite,c.toDataURL());
 }return portraits.get(sprite);}
