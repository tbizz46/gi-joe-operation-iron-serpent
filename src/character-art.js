import {assetURL} from './asset-url.js';
// Extract the original illustrations at their actual atlas boundaries. The
// atlas cells have different widths; equal-width slicing included neighboring
// boots and gun fragments, which become especially visible during deformation.
const regions=[
 {x:0,w:438,path:[[0,0],[438,0],[438,340],[390,375],[390,724],[0,724]]},
 {x:410,w:430,path:[[410,0],[840,0],[840,315],[805,350],[805,724],[410,724]]},
 {x:815,w:505,path:[[850,0],[1320,0],[1320,330],[1240,380],[1240,724],[815,724],[815,350],[850,320]]},
 {x:1245,w:485,path:[[1320,0],[1730,0],[1730,340],[1685,390],[1685,724],[1245,724],[1245,350],[1320,300]]},
 {x:1695,w:481,path:[[1740,0],[2176,0],[2176,724],[1695,724],[1695,350],[1740,315]]},
];
function loadLegacyArtwork(){return new Promise((resolve,reject)=>{
 const atlas=new Image();atlas.onload=()=>resolve(regions.map(region=>{
  const canvas=document.createElement('canvas');canvas.width=region.w;canvas.height=atlas.naturalHeight;
  const ctx=canvas.getContext('2d');ctx.beginPath();region.path.forEach(([x,y],i)=>i?ctx.lineTo(x-region.x,y):ctx.moveTo(x-region.x,y));ctx.closePath();ctx.clip();ctx.drawImage(atlas,-region.x,0);
  canvas.naturalWidth=canvas.width;canvas.naturalHeight=canvas.height;canvas.complete=true;return canvas;
 }));atlas.onerror=reject;atlas.src=assetURL('squad.png');
});}

// Preserve Duke and Storm Shadow's existing art. The replacement cast uses
// equal-width cells, so each new identity has a clean independent silhouette.
export async function loadOriginalArtwork(){
 const actors=await loadLegacyArtwork();
 const atlas=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=assetURL('franchise-cast.png');});
 const scarlett=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=assetURL('scarlett.png');});
 for(const index of [1,2,4]){
  const source=index===1?scarlett:atlas;
  const left=index===1?0:Math.round(index*atlas.naturalWidth/5),right=index===1?scarlett.naturalWidth:Math.round((index+1)*atlas.naturalWidth/5);
  const c=document.createElement('canvas');c.width=right-left;c.height=source.naturalHeight;
  const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(source,left,0,c.width,c.height,0,0,c.width,c.height);
  const data=cx.getImageData(0,0,c.width,c.height);let minX=c.width,minY=c.height,maxX=0,maxY=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const k=(y*c.width+x)*4;data.data[k+3]=data.data[k+3]>=220?255:0;
   if(data.data[k+3]){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  }
  cx.putImageData(data,0,0);
  const cut=document.createElement('canvas');cut.width=maxX-minX+9;cut.height=maxY-minY+9;cut.getContext('2d').drawImage(c,-minX+4,-minY+4);
  cut.naturalWidth=cut.width;cut.naturalHeight=cut.height;cut.complete=true;actors[index]=cut;
  const portrait=document.querySelector(index===1?'.recon':index===2?'.heavy':'.unused');
  if(portrait){portrait.style.backgroundImage=`url(${cut.toDataURL()})`;portrait.style.backgroundPosition='42% 1%';}
 }
 const trooper=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=assetURL('run5.png');});
 const troop=document.createElement('canvas');troop.width=Math.round(trooper.naturalWidth/4);troop.height=Math.round(trooper.naturalHeight/2);
 const tc=troop.getContext('2d',{willReadFrequently:true});tc.drawImage(trooper,0,0,troop.width,troop.height,0,0,troop.width,troop.height);
 const tp=tc.getImageData(0,0,troop.width,troop.height);for(let i=3;i<tp.data.length;i+=4)tp.data[i]=tp.data[i]>=220?255:0;tc.putImageData(tp,0,0);
 troop.naturalWidth=troop.width;troop.naturalHeight=troop.height;troop.complete=true;actors[5]=troop;
 return actors;
}
