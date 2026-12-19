import {inkFrame} from './ink.js';
import {widths} from './vehicle-scale.js';
import {registerHull} from './destruction-art.js';
import {recoilPose} from './recoil.js';
import {assetURL} from './asset-url.js';
import {cleanSprite} from './expanded-art.js';
import {projectPoint} from './depth.js';
import {drawFlame} from './combat-fx.js';
const frames=[];let ready=false;
export const airRaidArtReady=new Promise((resolve,reject)=>{const im=new Image();im.onerror=()=>reject(new Error('Could not load cobra-gliders.png'));im.onload=()=>{for(let i=0;i<4;i++){const x=Math.round(i%2*im.width/2),y=Math.round(Math.floor(i/2)*im.height/2),right=Math.round((i%2+1)*im.width/2),bottom=Math.round((Math.floor(i/2)+1)*im.height/2);frames.push(inkFrame(cleanSprite(im,x,y,right-x,bottom-y)));}registerHull('glider',frames[0]);ready=true;resolve();};im.src=assetURL('cobra-gliders.png');});
export const airRaidArtStatus=()=>({ready});
export function drawGlider(c,e,camera,time){
 if(!ready)return;const p=projectPoint(e.x,e.y-55,e.ground,camera),im=frames[Math.floor((e.flightClock||time)*2)%4],w=widths.glider*p.scale,h=w*im.height/im.width;
 c.save();const floor=projectPoint(e.x,e.ground,e.ground,camera);c.fillStyle='#0004';c.beginPath();c.ellipse(floor.x,floor.y,85*p.scale,12*p.scale,0,0,Math.PI*2);c.fill();c.translate(p.x,p.y);c.rotate(e.death?.angle??e.bank??0);c.scale(e.dir||1,1);
 const {kick,angle}=recoilPose(e);
 c.translate(-kick*4,0);c.rotate(angle*.5);
 if(e.death)c.globalAlpha=e.death.opacity;if(e.hitTime>.2)c.filter='brightness(2)';c.drawImage(im,-w/2,-h/2,w,h);c.filter='none';drawFlame(c,-w*.34,0,-1,'rifle',time,p.scale*.4);c.restore();
}
