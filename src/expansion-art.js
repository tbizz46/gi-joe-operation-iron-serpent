import {inkFrame} from './ink.js';
import {drawMount} from './mount-art.js';
import {widths} from './vehicle-scale.js';
import {registerHull} from './destruction-art.js';
import {recoilPose} from './recoil.js';
import {hoverArtReady,drawHoverSmoke,drawTurbineFan} from './hover-propulsion.js';
export {drawHoverGroundWash} from './hover-propulsion.js';
import {TOW_OFFSET} from './vehicle-rigs.js';
import {vehicleCrewReady,seatProfile,drawSeatedCrew} from './vehicle-crew.js';
import {drawWheelHubs} from './vehicle-wheels.js';
import {depthScale,projectPoint} from './depth.js';
import {assetURL} from './asset-url.js';
import {cleanSprite} from './expanded-art.js';
import {VEHICLES} from './ground-vehicles.js';
import {drawFlame} from './combat-fx.js';
const art={ready:false,vehicles:[]};
const load=file=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Could not load '+file));i.src=assetURL(file);});
export const expansionArtReady=Promise.all([load('expansion-vehicles.png'),load('air-chariot.png'),load('story-panels.png'),load('assault-vehicles.png'),vehicleCrewReady,hoverArtReady]).then(([vehicles,chariot,panels,assault])=>{
 const edges=[0,526,1133,1638,vehicles.width];for(let n=0;n<4;n++){const x=edges[n],right=edges[n+1];art.vehicles[n]=cleanSprite(vehicles,x,0,right-x,vehicles.height);}
 const extraEdges=[0,.325,.656,1].map(v=>Math.round(v*assault.width));for(let i=0;i<3;i++)art.vehicles[4+i]=cleanSprite(assault,extraEdges[i],0,extraEdges[i+1]-extraEdges[i],assault.height);
 art.chariot=inkFrame(cleanSprite(chariot,0,0,chariot.width,chariot.height));art.panels=panels;
 for(const [type,def] of Object.entries(VEHICLES))if(def.art!=null)registerHull(type,art.vehicles[def.art]);
 registerHull('chariot',art.chariot);
 art.ready=true;
});
export const expansionArtStatus=()=>({ready:art.ready});
export function drawLandVehicle(c,x,ground,{type='vamp',dir=1,time=0,moving=false,wheelTravel=0,crewHero=null,mount=0,towed=false,muzzle=false,launcher=false,flash=false,label='',scale=depthScale(ground)}={}){
 if(!art.ready)return;c.save();c.translate(x,ground);c.scale(scale,scale);x=0;ground=0;const def=VEHICLES[type],im=art.vehicles[def.art],w=def.width,h=w*im.height/im.width;
 c.save();c.fillStyle='#0006';c.beginPath();c.ellipse(x,ground,w*.45,12,0,0,7);c.fill();c.translate(x,ground+(moving?Math.sin(time*25)*1.3:0));c.scale(dir,1);
 if(flash)c.filter='brightness(1.8)';c.save();if(towed){c.beginPath();c.rect(-w/2,-h,w,h);c.rect(w*.14,-h*.205,w*.16,h*.22);c.clip('evenodd');}c.drawImage(im,-w/2,-h,w,h);c.restore();drawWheelHubs(c,im,w,h,type,wheelTravel,dir);c.filter='none';
 if(mount>0)drawMount(c,im,w,h,type,crewHero,mount);
 else if(crewHero!==false){
  crewHero??=['stinger','asp','ferret'].includes(type)?(type==='asp'?'cobra-gunner':type==='ferret'?'cobra-rider':'cobra-driver'):'joe-driver';
  const seat=seatProfile(type,h);if(seat.rider){c.strokeStyle='#343e37';c.lineWidth=3;c.beginPath();c.moveTo(-61,-37);c.lineTo(-36,-37);c.lineTo(-27,-26);c.stroke();}drawSeatedCrew(c,crewHero,seat);
  if(seat.front!=null){
   // Doors, hood and turret lip sit in front of the pilot's lap and legs.
   c.save();c.beginPath();c.rect(-w/2,seat.front,w,h);if(towed){c.rect(w*.14,-h*.205,w*.16,h*.22);c.clip('evenodd');}else c.clip();c.drawImage(im,-w/2,-h,w,h);drawWheelHubs(c,im,w,h,type,wheelTravel,dir);c.restore();
  }else{
   // The motorcycle's handlebar assembly overlaps the rider's hands.
   c.save();c.beginPath();c.rect(-w*.12,-h*.94,w*.21,h*.13);c.clip();c.drawImage(im,-w/2,-h,w,h);c.restore();
  }
 }
 if(moving){c.globalAlpha=.24;c.fillStyle='#aa9e6c';for(let n=0;n<5;n++){c.beginPath();c.ellipse(-w*.4-((time*80+n*15)%70),-5-n%2*4,14+n*4,4+n,0,0,7);c.fill();}c.globalAlpha=1;}
 if(def.launcher){
  const {muzzle:x,height:y}=def.launcher;
  c.fillStyle='#131d21';c.fillRect(x-38,-y-6,39,12);
  c.fillStyle='#73807e';c.fillRect(x-37,-y-5,35,3);
  c.fillStyle='#b89a67';c.fillRect(x-8,-y-5,3,10);
 }
 const port=launcher&&def.launcher||def;
 if(muzzle)drawFlame(c,port.muzzle||135,-(port.height||105),1,launcher||type==='mobat'||type==='stinger'?'launcher':'minigun',time);
 c.restore();if(label){c.save();c.textAlign='center';c.font='700 14px "Barlow Condensed"';c.fillStyle='#dfff9b';c.fillText(label,x,ground-h-48);c.restore();}c.restore();
}
export function drawTowRig(c,x,ground,{scale=depthScale(ground),dir=1,time=0,wheelTravel=0,moving=false,muzzle=false,active=true}={}){
 c.save();c.translate(x,ground);c.scale(scale,scale);
 // Gun-pod tongue joins the transport's rear hitch in both facings.
 c.save();c.scale(dir,1);c.strokeStyle='#151c18';c.lineWidth=7;c.beginPath();c.moveTo(76,-60);c.lineTo(TOW_OFFSET-162,-72);c.stroke();c.strokeStyle='#adb09a';c.lineWidth=2;c.stroke();c.restore();
 drawLandVehicle(c,0,0,{type:'asp',scale:1,dir,time,wheelTravel,moving,towed:true,muzzle,crewHero:active?'cobra-gunner':false});
 drawLandVehicle(c,dir*TOW_OFFSET,0,{type:'stinger',scale:1,dir,time,wheelTravel,moving,crewHero:active?'cobra-driver':false});c.restore();
}
export function drawChariot(c,e,camera,time){
 if(!art.ready)return;const point=projectPoint(e.x,e.y-(e.hover||75)-70,e.ground,camera),x=point.x,y=point.y,w=widths.chariot*depthScale(e.ground),h=w*art.chariot.height/art.chariot.width;
 c.save();c.translate(x,y);c.rotate(Math.sin(time*2)*.035);c.scale(e.dir===1?-1:1,1);
 const recoil=recoilPose(e);
 c.translate(recoil.kick*6,0);c.rotate(-recoil.angle*.36);
 drawHoverSmoke(c,w,h,time);
 for(const nx of [-.10,.20])drawFlame(c,w*nx,h*.405,1,'rifle',time+nx,.55*point.scale,Math.PI/2);
 if(e.hitTime>.17)c.filter='brightness(1.8)';c.drawImage(art.chariot,-w/2,-h/2,w,h);drawTurbineFan(c,art.chariot,w,h,time);c.filter='none';
 drawFlame(c,w*.37,h*.22,1,'rifle',time,depthScale(e.ground));if(e.muzzleTime>0)drawFlame(c,-w*.035,h*.29,-1,'minigun',time,depthScale(e.ground));c.restore();
}
export function drawStoryPanel(c,line,time){
 if(!art.ready)return;const panel=line.side==='cobrala'?2:line.side==='cobra'?1:0;
 const scale=1.03+Math.sin(time*.15)*.015;c.save();c.translate(720,400);c.scale(scale,scale);c.drawImage(art.panels,-720,-400,1440,800);c.restore();c.fillStyle='#020b0770';for(let n=0;n<3;n++)if(n!==panel)c.fillRect(n*480,0,480,800);
 const grad=c.createLinearGradient(0,0,0,800);grad.addColorStop(0,'#020b07aa');grad.addColorStop(.35,'#020b0700');grad.addColorStop(1,'#020b07ee');c.fillStyle=grad;c.fillRect(0,0,1440,800);
}
