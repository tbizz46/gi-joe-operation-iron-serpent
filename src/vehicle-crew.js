import {cartoonReady,crewPose} from './cartoon.js';
import {inkFrame} from './ink.js';
import {assetURL} from './asset-url.js';
import {instructorReady} from './instructor.js';
import {ROSTER} from './roster.js';
const art={drivers:{},riders:{},operators:{},ready:false};
const load=file=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Could not load '+file));i.src=assetURL(file);});
function extract(im,n,columns=4,rows=3){
 const x=Math.round(n%columns*im.width/columns),y=Math.round(Math.floor(n/columns)*im.height/rows),right=Math.round((n%columns+1)*im.width/columns),bottom=Math.round((Math.floor(n/columns)+1)*im.height/rows);
 const c=document.createElement('canvas');c.width=right-x;c.height=bottom-y;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,x,y,c.width,c.height,0,0,c.width,c.height);
 const p=ctx.getImageData(0,0,c.width,c.height);let x0=c.width,y0=c.height,x1=0,y1=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const k=(y*c.width+x)*4;p.data[k+3]=p.data[k+3]>=220?255:0;if(p.data[k+3]){x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1);}}
 ctx.putImageData(p,0,0);const out=document.createElement('canvas');out.width=x1-x0+3;out.height=y1-y0+3;out.getContext('2d').drawImage(c,1-x0,1-y0);return inkFrame(out);
}
export const vehicleCrewReady=Promise.all([load('crew-drivers.png'),load('crew-riders.png'),load('vehicle-operators.png'),instructorReady,cartoonReady]).then(([d,r,operators,instructor])=>{ROSTER.filter(h=>h.sprite<34).forEach((h,i)=>{art.drivers[h.id]=extract(d,i);art.riders[h.id]=extract(r,i);});art.drivers.sarge=instructor.driver;art.riders.sarge=instructor.rider;['cobra-driver','cobra-rider','crimson-driver','cobra-commander','joe-driver','cobra-gunner'].forEach((id,i)=>art.operators[id]=extract(operators,i,2,3));
 for(const h of ROSTER.filter(h=>h.sprite>34)){
  art.drivers[h.id]=crewPose(h.sprite,false);
  art.riders[h.id]=crewPose(h.sprite,true);
 }
 art.ready=true;});
export const vehicleCrewStatus=()=>({ready:art.ready,drivers:Object.keys(art.drivers).length,riders:Object.keys(art.riders).length,operators:Object.keys(art.operators).length});
// Seat profiles are in unscaled vehicle coordinates; crew and vehicle share
// the same facing, suspension transform and depth projection.
export function seatProfile(type,h){
 if(type==='ferret')return {rider:true,x:-50,bottom:-38,height:133,anchor:.22,front:null};
 if(type==='asp')return {x:-49,bottom:-h*.48+40,height:111,anchor:.3,front:-h*.48};
 if(type==='ram')return {rider:true,x:-60,bottom:-41,height:137,anchor:.22,front:null};
 if(type==='mobat')return {x:-84,bottom:-h*.745+66,height:120,anchor:.3,front:-h*.745};
 if(type==='awe')return {x:-39,bottom:-h*.36+31,height:120,anchor:.3,front:-h*.36};
 return {x:-30,bottom:-h*.36+31,height:120,anchor:.3,front:-h*.36};
}
export function drawSeatedCrew(c,id,profile){
 if(!art.ready||!id)return false;const im=(profile.rider?art.riders:art.drivers)[id]||art.operators[id];if(!im)return false;
 const w=profile.height*im.width/im.height;c.drawImage(im,profile.x-w*profile.anchor,profile.bottom-profile.height,w,profile.height);return true;
}
export function drawCabinCrew(c,id,x,y,height){return drawSeatedCrew(c,id,{x,bottom:y+height,height,anchor:.35,rider:false});}
