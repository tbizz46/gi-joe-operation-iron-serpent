import {assetURL} from './asset-url.js';
import {projectPoint} from './depth.js';
const art=[];let ready=false;
export const hoverArtReady=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{
 // The compact first smoke/dust cells have full transparent margins. Keeping
 // their soft alpha avoids the hard opaque edges of a binary sprite mask.
 for(const row of [0,1]){const c=document.createElement('canvas');c.width=Math.round(im.width/4);c.height=Math.round(im.height/2);c.getContext('2d').drawImage(im,0,row*im.height/2,im.width/4,im.height/2,0,0,c.width,c.height);art.push(c);}ready=true;resolve();};im.onerror=()=>reject(new Error('Could not load hover-wash.png'));im.src=assetURL('hover-wash.png');});
export const hoverArtStatus=()=>({ready});
export function drawTurbineFan(c,image,w,h,time){
 const cx=w*.367,cy=h*.012,rx=w*.075,ry=h*.16;
 c.save();c.translate(cx,cy);c.scale(rx,ry);c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.clip();c.rotate(time*32);
 c.drawImage(image,image.width*(.867-.075),image.height*(.512-.16),image.width*.15,image.height*.32,-1,-1,2,2);c.restore();
}
export function drawHoverSmoke(c,w,h,time){
 if(!ready)return;const scale=w/385;
 for(let i=0;i<8;i++){
  const phase=(time*.85+i*.137)%1,side=i%2?-1:1,x=side*w*.15+side*phase*w*.22,y=h*.46+phase*24*scale,size=(35+phase*65)*scale;
  c.save();c.globalAlpha=(1-phase)*.24;c.translate(x,y);c.rotate(side*phase*.7);c.drawImage(art[0],-size/2,-size*.35,size,size*.65);c.restore();
 }
}
export function drawHoverGroundWash(c,e,camera,time){
 if(!ready)return;const p=projectPoint(e.x,e.ground,e.ground,camera);
 c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale);
 c.fillStyle='#050a0866';c.beginPath();c.ellipse(0,0,120,17,0,0,Math.PI*2);c.fill();
 for(let i=0;i<6;i++){
  const phase=(time*.9+i/6)%1,side=i%2?1:-1,x=side*(20+phase*140),size=100+phase*140;
  c.save();c.globalAlpha=(1-phase)*.38;c.drawImage(art[1],x-size/2,-size*.17,size,size*.32);c.restore();
 }
 for(let i=0;i<14;i++){
  const phase=(time*(.7+i%3*.1)+i*.071)%1,side=i%2?1:-1,x=side*(22+phase*170),y=-Math.sin(phase*Math.PI)*(12+i%4*5);
  c.save();c.globalAlpha=(1-phase)*.75;c.translate(x,y);c.rotate(side*phase*7);c.fillStyle=i%2?'#756c55':'#383b31';c.fillRect(-2,-1,3+i%3,2+i%2);c.restore();
 }
 const glow=c.createRadialGradient(0,-6,0,0,-6,95);glow.addColorStop(0,'#ffbb5538');glow.addColorStop(1,'#ff773300');c.fillStyle=glow;c.fillRect(-95,-40,190,70);c.restore();
}
