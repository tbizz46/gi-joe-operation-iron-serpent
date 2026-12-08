import {assetURL} from './asset-url.js';
import {cleanSprite} from './expanded-art.js';
const kicks={},bosses={},samples={};let ready=false;
const ids=[0,1,2,6,7,8,9,10,11,12,13,14];
const load=file=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Could not load '+file));im.src=assetURL(file);});
function cell(im,n,columns,rows){const x=Math.round(n%columns*im.width/columns),right=Math.round((n%columns+1)*im.width/columns),y=Math.round(Math.floor(n/columns)*im.height/rows),bottom=Math.round((Math.floor(n/columns)+1)*im.height/rows);return cleanSprite(im,x,y,right-x,bottom-y);}
export const meleeArtReady=Promise.all([load('hero-kick.png'),load('melee21.png'),load('melee22.png')]).then(([heroes,p,n])=>{ids.forEach((id,i)=>kicks[id]=cell(heroes,i,4,3));for(const [id,im]of [[21,p],[22,n]])bosses[id]=Array.from({length:8},(_,i)=>cell(im,i,4,2));ready=true;});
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
  const extend=Math.sin(progress*Math.PI),shoulder={x:height*.06,y:-height*.72},elbow={x:height*(.12+.16*extend),y:-height*(.57+.14*extend)},fist={x:height*(.13+.43*extend),y:-height*(.86-.14*extend)};
  const colors={0:'#52603b',1:'#354452',2:'#252b31',6:'#775b3e',7:'#303330',8:'#566143',9:'#588c8b',10:'#435134',11:'#35536a',12:'#4b5840',13:'#89724e',14:'#93372e'};
  c.lineCap='round';c.lineJoin='round';c.strokeStyle='#111a17';c.lineWidth=height*.09;c.beginPath();c.moveTo(shoulder.x,shoulder.y);c.lineTo(elbow.x,elbow.y);c.lineTo(fist.x,fist.y);c.stroke();c.strokeStyle=colors[index]||'#48513d';c.lineWidth=height*.065;c.stroke();c.fillStyle='#29312e';c.strokeStyle='#7a8478';c.lineWidth=1;c.beginPath();c.ellipse(fist.x,fist.y,height*.055,height*.04,-.1,0,Math.PI*2);c.fill();c.stroke();
 }else{
  const w=height*original.width/original.height;c.rotate(Math.sin(progress*Math.PI)*(kick?-.15:.1));c.drawImage(original,-w*.45+Math.sin(progress*Math.PI)*height*.08,-height,w,height);
  if(kick){c.strokeStyle='#3c4937';c.lineWidth=height*.13;c.lineCap='round';c.beginPath();c.moveTo(0,-height*.43);c.lineTo(Math.sin(progress*Math.PI)*height*.65,-height*.34);c.stroke();}
 }
 c.restore();return true;
}
