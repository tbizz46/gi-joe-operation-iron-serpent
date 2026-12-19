import {drawFighter} from './dojo-art.js';
import {inkFrame} from './ink.js';
import {recoilPose,RECOIL_TIME} from './recoil.js';
import {assetURL} from './asset-url.js';
import {figureCells} from './sprite-cells.js';
import {contact,SPECIAL_DURATION} from './specials.js';
import {instructorReady,instructor} from './instructor.js';

const rows=[
 ['duke','scarlett','snake','roadblock'],
 ['flint','ladyjaye','gungho','beachhead'],
 ['shipwreck','stalker','doc','jinx']
];
const frames={};
async function loadSheet(n){
 const image=new Image();
 image.src=assetURL('special-'+n+'.webp');
 await image.decode();
 return figureCells(image,4,4,true).map(inkFrame);
}
export const specialArtReady=Promise.all([...[0,1,2,3].map(loadSheet),instructorReady]).then(sheets=>{
 rows.forEach((ids,i)=>ids.forEach((id,j)=>{frames[id]=sheets[i].slice(j*4,j*4+4);}));
 frames.sarge=instructor.special;
 frames.jinx=sheets[3];
});

// Each sequence has a wind-up, release and recovery. Keep the point of
// contact tied to the simulation even when a slow frame skips a pose.
export function frameAt(id,t){
 if(id==='jinx')return Math.min(15,Math.floor(t*16/SPECIAL_DURATION));
 const impact=contact[id];
 if(t<impact)return t<impact*.46?0:1;
 if(id==='roadblock')return t<.79?1+Math.floor((t-impact)*12)%2:3;
 if(id==='sarge')return t<.9?2:3;
 return t<impact+.25?2:3;
}
function arc(c,x,y,w,h,angle,color){
 c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;
 c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(0,h*2,w,0);
 c.quadraticCurveTo(0,h*1.35,-w,0);c.fill();c.restore();
}
function shield(c,t){
 const k=Math.min(1,t*4,(1-t)*6);
 c.save();c.scale(1,k);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(38+18*k,0);
  c.beginPath();c.moveTo(0,-62);c.lineTo(14,-45);c.lineTo(14,28);c.lineTo(-5,52);c.lineTo(-12,-44);c.closePath();
  c.fillStyle='#ffb34388';c.fill();c.lineWidth=3;c.strokeStyle='#ffe8a0';c.stroke();c.restore();
 }
 c.restore();
}
export function crosses(c,p){
 c.fillStyle='#83ffb5';
 for(let i=0;i<3;i++){
  const y=-90*((p+i/3)%1),x=i*40-40;
  c.fillRect(x-4,y-12,8,24);c.fillRect(x-12,y-4,24,8);
 }
}
function dust(c,p){
 for(let i=-6;i<=6;i++){
  c.fillStyle=i%2?'#ffdd89':'#df9561';
  c.fillRect(i*p*30,-Math.sin(p*Math.PI)*(24+(i*i*37)%63),6,5);
 }
}
export function drawSpecialPose(c,x,y,height,dir,a){
 const id=a.hero,poses=frames[id];
 if(!poses)return false;
 const t=SPECIAL_DURATION-a.specialTime,p=t/SPECIAL_DURATION,n=frameAt(id,t);
 const impact=contact[id],q=Math.max(0,(t-impact)/(SPECIAL_DURATION-impact));
 if(id==='snake'){
  // The dash moves the actor on the contact tick. Leave fading copies
  // of the extended pose in the space crossed on that tick.
  dir=a.dashFacing??dir;
  const move={kind:'sword',time:t,impact,duration:SPECIAL_DURATION};
  const fighter={...a,ground:a.worldGround??a.ground,melee:move};
  if(q>0&&q<.32){
   const echo={...fighter,melee:{...move,time:impact}};
   for(let i=3;i>0;i--){
    c.save();c.globalAlpha*=(1-q/.32)*.4/i;
    drawFighter(c,echo,2,x-dir*i*85,y,height,dir,false);c.restore();
   }
  }
  drawFighter(c,fighter,2,x,y,height,dir,false);
  return true;
 }
 c.save();c.translate(x,y);c.scale(dir*height/160,height/160);
 const lift=id==='jinx'?44*Math.sin(p*Math.PI):0;
 const stride=id==='beachhead'?35*Math.sin(p*Math.PI):0;
 function pose(i,dx=0,dy=0,alpha=1){
  const im=poses[i],h=160*(heights[id]?.[i]??1),w=h*im.width/im.height;
  c.save();c.globalAlpha*=alpha;
  c.drawImage(im,dx-w*.5+stride,dy-h-lift,w,h);c.restore();
 }
 if(id==='jinx'){
  for(let i=2;i>0;i--)if(n>=i)pose(n-i,-i*11,4*i,.24/i);
  arc(c,0,-lift-76,118,-48,p*7,'#ff483a99');
 }
 if(id==='roadblock'&&q>0&&t<.79){
  // The suppression burst is animated at twelve discharges per second.
  const {kick}=recoilPose({firingWeapon:'heavy',recoilTime:RECOIL_TIME-(t-impact)%(1/12)});
  c.transform(1,0,.073*kick,1,0,0);
 }
 pose(n);
 if(id==='jinx')arc(c,0,-lift-80,126,26,p*7,'#fff6cab0');
 if(id==='sarge'){c.translate(0,-74);shield(c,p);}
 if(q>0)switch(id){
  case 'gungho':dust(c,q);break;
  case 'doc':c.translate(0,-70);crosses(c,q);break;
  case 'beachhead':if(q<.45)arc(c,60,-90,110,65,-.9+q*4,'#f5fbffcc');break;
  case 'roadblock':if(n===2)arc(c,85,-169,37,14,-.58,'#ffdc62');break;
  case 'shipwreck':c.fillStyle='#374454';c.strokeStyle='#ffd05f';c.lineWidth=3;
   c.beginPath();c.arc(46+190*q,-76*(1-q)-100*Math.sin(q*Math.PI),10,0,Math.PI*2);c.fill();c.stroke();break;
 }
 c.restore();return true;
}

const heights={
 duke:[1,1,1.1,1],roadblock:[1,1,1,.81],
 jinx:[1,1,1,1,1,1,1,1,1,1,1,1,1,.92,.86,.76],
 flint:[.72,.96,1,.94],ladyjaye:[1,1,.94,.9],gungho:[.94,1.12,.63,.98],
 doc:[.7,.7,.73,.72],sarge:[.89,1.1,1,.95],beachhead:[.69,.78,.76,.69]
};

// Mounted abilities stay attached to the chassis, leaving the seated crew visible.
export function drawVehicleSpecial(c,a,x,y,scale){
 const p=1-a.specialTime/SPECIAL_DURATION;
 c.save();c.translate(x,y-65*scale);c.scale(a.dir*scale,scale);
 switch(a.hero){
  case 'sarge':c.scale(2.6,1.3);shield(c,p);break;
  case 'doc':crosses(c,p);break;
  case 'gungho':c.translate(0,60);dust(c,p);break;
  case 'jinx':case 'snake':
   for(const side of [-1,1])arc(c,135*side,-10,104,46,side*(p*4-2),'#baf7ffde');
   break;
  case 'stalker':
   c.fillStyle='#bcff83';
   for(let j=0;j<3;j++){
    c.globalAlpha=Math.max(0,1-Math.abs(p*4-j-1));
    c.beginPath();c.arc(65+125*j,-100+35*(j%2),6,0,Math.PI*2);c.fill();
   }
   break;
  case 'shipwreck':c.fillStyle='#ffc034';c.fillRect(-170*p,60*p,25,10);break;
  case 'duke':case 'beachhead':
   for(let j=0;j<5;j++){c.fillStyle=a.hero==='duke'?'#ffcc77':'#78efef';c.fillRect(-125-190*((p+j*.32)%1),j*18-45,18,3);}
   break;
  default:
   for(let j=-1;j<=1;j++)arc(c,125+460*p,-20+j*90*p,72,12,.14*j,'#ffda67');
 }
 c.restore();
}
