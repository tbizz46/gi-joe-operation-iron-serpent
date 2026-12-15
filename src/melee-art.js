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
function anchor(im){return im.width*.27;}
export function drawGuard(c,index,h,phase,run){
 const im=punches[index][0],s=h/im.height;
 const bob=run*Math.abs(Math.sin(phase))*h*.048;
 c.drawImage(im,-im.headCenter*s,-h-bob,im.width*s,h);
}
export function drawMelee(c,original,index,x,y,height,dir,motion){
 const a=motion.melee;if(!a||!ready)return false;const progress=Math.min(.999,a.time/a.duration),kick=a.kind==='kick';samples[index]={kind:a.kind,progress,calls:(samples[index]?.calls||0)+1};
 c.save();c.translate(x,y);c.scale(dir,1);c.translate(Math.sin(progress*Math.PI)*height*.07,0);
 if(bosses[index]){const frame=(kick?4:0)+Math.min(3,Math.floor(progress*4)),im=bosses[index][frame],reference=Math.max(...bosses[index].map(p=>p.height)),scale=height/reference;c.drawImage(im,-im.width*.38*scale,-im.height*scale,im.width*scale,im.height*scale);}
 else if(kick&&kicks[index]){const im=kicks[index],scale=height/im.height;c.rotate(-Math.sin(progress*Math.PI)*.04);c.drawImage(im,-anchor(im)*scale,-height,im.width*scale,height);}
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
