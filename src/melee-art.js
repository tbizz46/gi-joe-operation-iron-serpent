import {assetURL} from './asset-url.js';
import {cleanSprite} from './expanded-art.js';
const kicks={},bosses={},samples={},arms=[];let ready=false;
const ids=[0,1,2,6,7,8,9,10,11,12,13,14];
const load=file=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Could not load '+file));im.src=assetURL(file);});
function cell(im,n,columns,rows){const x=Math.round(n%columns*im.width/columns),right=Math.round((n%columns+1)*im.width/columns),y=Math.round(Math.floor(n/columns)*im.height/rows),bottom=Math.round((Math.floor(n/columns)+1)*im.height/rows);return cleanSprite(im,x,y,right-x,bottom-y);}
export const meleeArtReady=Promise.all([load('hero-kick.png'),load('melee21.png'),load('melee22.png'),load('arm-rig.png')]).then(([heroes,p,n,rig])=>{ids.forEach((id,i)=>kicks[id]=cell(heroes,i,4,3));for(const [id,im]of [[21,p],[22,n]])bosses[id]=Array.from({length:8},(_,i)=>cell(im,i,4,2));for(let row=0;row<3;row++)arms[row]=Array.from({length:3},(_,col)=>cell(rig,row*3+col,3,3));ready=true;});
export const meleeArtStatus=()=>({ready,samples:Object.fromEntries(Object.entries(samples).map(([i,s])=>[i,{...s}]))});
function anchor(im){return im.width*.27;}
export function drawMelee(c,original,index,x,y,height,dir,motion){
 const a=motion.melee;if(!a||!ready)return false;const progress=Math.min(.999,a.time/a.duration),kick=a.kind==='kick';samples[index]={kind:a.kind,progress,calls:(samples[index]?.calls||0)+1};
 c.save();c.translate(x,y);c.scale(dir,1);c.translate(Math.sin(progress*Math.PI)*height*.07,0);
 if(bosses[index]){const frame=(kick?4:0)+Math.min(3,Math.floor(progress*4)),im=bosses[index][frame],reference=Math.max(...bosses[index].map(p=>p.height)),scale=height/reference;c.drawImage(im,-im.width*.38*scale,-im.height*scale,im.width*scale,im.height*scale);}
 else if(kick&&kicks[index]){const im=kicks[index],scale=height/im.height;c.rotate(-Math.sin(progress*Math.PI)*.04);c.drawImage(im,-anchor(im)*scale,-height,im.width*scale,height);}
 else if(kicks[index]){
  // Original legs plus the painted unarmed guard torso; a jointed gloved
  // arm supplies the wind-up, extension and recovery of a straight punch.
  const guard=kicks[index],scale=height/guard.height,ax=anchor(guard)*scale;
  c.save();c.beginPath();c.rect(-height,-height*.55,height*2,height*.58);c.clip();const ow=height*original.width/original.height;c.drawImage(original,-ow*.44,-height,ow,height);c.restore();
  c.save();c.beginPath();c.rect(-ax,-height,guard.width*scale,height*.47);c.rect(height*.17,-height*.86,height*.7,height*.34);c.clip('evenodd');c.drawImage(guard,-ax,-height,guard.width*scale,height);c.restore();
  // Two-bone inverse kinematics with painted anatomical shoulder, forearm
  // and glove parts. Fixed bone lengths prevent a rubber or stick-like arm.
  const extend=Math.sin(progress*Math.PI),shoulder={x:height*.045,y:-height*.735},fist={x:height*(.16+.225*extend),y:-height*(.79-.05*extend)},length=height*.18;
  const dx=fist.x-shoulder.x,dy=fist.y-shoulder.y,d=Math.min(length*1.99,Math.hypot(dx,dy)),angle=Math.atan2(dy,dx),bend=Math.acos(d/(2*length)),elbow={x:shoulder.x+Math.cos(angle+bend)*length,y:shoulder.y+Math.sin(angle+bend)*length};
  const row=[1,2,7,14].includes(index)?1:[10,12,13].includes(index)?2:0,parts=arms[row];
  const bone=(im,a,b,thickness)=>{const distance=Math.hypot(b.x-a.x,b.y-a.y);c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));c.drawImage(im,-height*.015,-thickness/2,distance+height*.025,thickness);c.restore();};
  bone(parts[0],shoulder,elbow,height*.105);bone(parts[1],elbow,fist,height*.082);c.save();c.translate(fist.x,fist.y);c.rotate(angle*.3);c.drawImage(parts[2],-height*.025,-height*.047,height*.085,height*.088);c.restore();

 }else{
  const w=height*original.width/original.height;c.rotate(Math.sin(progress*Math.PI)*(kick?-.15:.1));c.drawImage(original,-w*.45+Math.sin(progress*Math.PI)*height*.08,-height,w,height);
  if(kick){c.strokeStyle='#3c4937';c.lineWidth=height*.13;c.lineCap='round';c.beginPath();c.moveTo(0,-height*.43);c.lineTo(Math.sin(progress*Math.PI)*height*.65,-height*.34);c.stroke();}
 }
 c.restore();return true;
}
