import {inkFrame} from './ink.js';
import {assetURL} from './asset-url.js';import {cleanSprite} from './expanded-art.js';import {projectPoint} from './depth.js';
const art=[],flight=[];let ready=false;
export const biologicalArtStatus=()=>({ready});
const load=file=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Could not load '+file));im.src=assetURL(file);});
export const biologicalArtReady=Promise.all([load('biological-fx.png'),load('nemesis-flight.png')]).then(([im,n])=>{for(let i=0;i<3;i++)art.push(cleanSprite(im,Math.round(i*im.width/3),0,Math.round(im.width/3),im.height));const edges=[0,.202,.519,.775,1].map(v=>Math.round(v*n.width));for(let i=0;i<4;i++)flight.push(inkFrame(cleanSprite(n,edges[i],0,edges[i+1]-edges[i],n.height)));ready=true;});
export function drawNemesisFlight(c,x,y,height,dir,motion){if(!ready||!motion.flight)return false;const t=motion.flight.time,frame=t<1.45?Math.floor(t*7)%2:t>2?3:2,im=flight[frame],scale=height/Math.max(...flight.map(f=>f.height));c.save();c.translate(x,y);c.scale(dir,1);c.drawImage(im,-im.width*.5*scale,-im.height*scale,im.width*scale,im.height*scale);c.restore();return true;}

export function drawOrganicProjectile(c,b,camera){if(!ready)return;const p=projectPoint(b.x,b.y,b.lane,camera),size=36*p.scale;c.save();c.translate(p.x,p.y);c.rotate(b.life*1.2);c.drawImage(art[2],-size/2,-size/2,size,size);c.restore();}
export function drawOrganicAttack(c,e,camera){if(!ready)return;const p=projectPoint(e.x,e.y-100,e.ground,camera);c.save();c.translate(p.x,p.y);c.scale((e.dir||1)*p.scale,p.scale);
 if(e.rush){const extent=Math.sin(Math.min(1,e.rush.time/.6)*Math.PI);c.globalAlpha=.85;c.drawImage(art[1],20,-45,110+extent*40,90);}
 if(e.tentacleTime>0){const extend=Math.sin(Math.min(1,(.65-e.tentacleTime)/.65)*Math.PI);for(let i=0;i<3;i++){c.save();c.translate(-18,5+i*12);c.rotate(-.5+i*.36);c.drawImage(art[0],0,-8,90+extend*170,18+i*3);c.restore();}}
 c.restore();}
