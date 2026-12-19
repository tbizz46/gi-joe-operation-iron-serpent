import {drawFallGround} from './death-motion.js';
import {makeRig,paintRig,paintLeg,fieldSocket,fieldPose} from './field-motion.js';
import {triangle} from './target-pose.js';
import {HERO_HEIGHT} from './depth.js';

// Offsets are relative to the height of the painted figure, facing right.
// Foot position is independent of breathing, recoil and direction of travel.
const quick=new Set(['jinx','snake','scarlett','ladyjaye']);
const heavy=new Set(['roadblock','sarge','gungho']);
const profiles=new Map();
export function stancePoint(hero,x,y,brace=0){
 const bend=quick.has(hero)?.086:heavy.has(hero)?.064:.073;
 const spread=heavy.has(hero)?.068:.052;
 const side=Math.max(-1,Math.min(1,(x+.045)*11));
 // The two legs bend around separate knees. The jacket overlaps the hips,
 // and the arms and rifle translate as a single rigid part of the torso.
 const joints=[
  [0,.132+.022*brace,0],
  [.17,.1+.022*brace,0],
  [.23,.079+.019*brace,0],
  [.42,.079+.019*brace,0],
  [.51,.004,bend*.08],
  [.56,-.016,bend*.14],
  [.69,.062+side*.024,bend*.44],
  [.76,.047+side*.033,bend*.6],
  [.91,side*spread,bend],
  [1,side*spread,bend]
 ];
 for(let i=1;i<joints.length;i++){
  const [top,dx,dy]=joints[i-1],[end,ex,ey]=joints[i];
  if(y<=end){
   const f=(y-top)/(end-top);
   return {x:x+dx+(ex-dx)*f,y:(y-dy-(ey-dy)*f)/(1-bend)};
  }
 }
 return {x,y};
}

function bake(im,id,brace){
 const anchor=(im.stanceAnchor??.5)*im.width,h=im.height;
 const pad=Math.ceil(.19*h),canvas=document.createElement('canvas');
 canvas.width=im.width+2*pad;canvas.height=h;
 const c=canvas.getContext('2d');
 const ys=[0,.17,.23,.42,.51,.56,.69,.76,.91,1];
 const xs=[0,anchor-h*.14,anchor+h*.05,im.width];
 const rows=ys.map(y=>xs.map(x=>{
  const v=stancePoint(id,(x-anchor)/h,y,brace);
  return {uv:{x,y:y*h},p:{x:anchor+pad+v.x*h,y:v.y*h}};
 }));
 const face=(a,b,d)=>triangle(c,im,a.uv,b.uv,d.uv,a.p,b.p,d.p);
 for(let j=1;j<rows.length;j++)for(let i=1;i<xs.length;i++){
  const a=rows[j-1][i-1],b=rows[j-1][i],d=rows[j][i-1],e=rows[j][i];
  face(a,b,d);face(b,e,d);
 }
 return {canvas,anchor:anchor+pad};
}

// Find the end of each painted rifle once. The characters carry them at
// slightly different heights. The flash and projectile use the same socket.
export function registerFighter(im,id,guard){
 if(!im?.getContext)return;
 const w=im.width,h=im.height,top=Math.floor(.23*h),bottom=Math.floor(.415*h);
 const {data}=im.getContext('2d').getImageData(0,top,w,bottom-top);
 let tip=0,sum=0,n=0;
 for(let i=3;i<data.length;i+=4){
  if(data[i]<200)continue;
  const x=(i>>2)%w;
  if(x>tip){tip=x;sum=0;n=0;}
  if(x===tip){sum+=top+Math.floor((i>>2)/w);n++;}
 }
 if(!n)return;
 const x=(tip-w*(im.stanceAnchor??.5))/h,y=sum/n/h;
 const rig=makeRig(im,id,guard);
 if(rig){
  profiles.set(id,{im,rig,tip:{x:(tip-w/2)/h*240-rig.cx,y:y*240}});
  return;
 }
 const socket=stancePoint(id,x,y,1);
 profiles.set(id,{im,frames:[],reach:socket.x*HERO_HEIGHT,rise:(1-socket.y)*HERO_HEIGHT});
}
export function weaponSocket(a){
 const profile=profiles.get(a.hero??a.sprite);
 if(profile?.rig&&!a.rollTime&&!a.flipTime&&!a.mounted&&!a.vehicle&&!a.glider&&!a.dojoGuard)return fieldSocket(a.hero??a.sprite,a,profile.tip);
 if(!a.hero||a.duck||a.air>1||a.rollTime||a.mounted)return null;
 if(a.run>.03)return {reach:64,rise:122};
 return profiles.get(a.hero);
}
export function drawReadyPose(c,im,height,motion){
 const profile=profiles.get(motion.hero);
 if(!profile||profile.rig||profile.im!==im||motion.aim&&!motion.aim.level)return false;
 const step=Math.min(2,Math.ceil((motion.braceTime||0)*5));
 const {canvas,anchor}=profile.frames[step]??=bake(im,motion.hero,step/2);
 const rise=step?0:Math.sin((motion.clock||0)*1.45)*1.5;
 c.drawImage(canvas,-anchor*height/im.height,-height-rise,canvas.width*height/im.height,height+rise);
 return true;
}

export function drawBoardingLeg(c,hero,side,leg){
 const rig=profiles.get(hero)?.rig;
 if(rig)paintLeg(c,rig,side,leg,HERO_HEIGHT/240);
}

function shadow(c,x,y,w,h,opacity){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,.18,0,0,1);
 g.addColorStop(0,'#100e16');g.addColorStop(1,'#100e1600');
 c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}

// Use the same sampled joints for the shadow and the body. Fade contact
// under each sole as it leaves the floor, keeping a softer cast shadow.
export function drawFooting(c,x,y,h,dir,a,articulated=true){
 const floor=a.ground??(y+(a.air||0)),unit=h/240;
 const elevation=Math.max(0,floor-y)/unit,weight=1/(1+elevation/96);
 const pose=articulated?fieldPose(a,h):null;
 const center=pose&&!pose.spin?pose.hip.x:0;
 shadow(c,x+dir*center*unit,floor,(125-22*weight)*unit,17*unit,.18+.28*weight);
 if(pose&&!pose.spin)for(const {ankle} of pose.legs){
  const lift=Math.max(0,elevation-18-ankle.y);
  if(lift>=29)continue;
  const toe=ankle.x>center?9:2;
  shadow(c,x+dir*(ankle.x+toe)*unit,floor,35*unit,6*unit,.83*(1-lift/29));
 }
 return pose;
}

// Tint the assembled fighter once. Filtering each sleeve, joint, blade
// highlight and hilt wrap separately makes simultaneous cuts expensive.
let tintLayer;
function paintTinted(c,rig,height,a){
 if(!tintLayer){
  const canvas=document.createElement('canvas');
  canvas.width=672;canvas.height=448;
  tintLayer=canvas.getContext('2d');
  tintLayer.translate(336,396);
 }
 tintLayer.clearRect(-336,-396,672,448);
 paintRig(tintLayer,rig,240,a,true);
 c.scale(height/240,height/240);
 c.drawImage(tintLayer.canvas,-336,-396);
}

export function drawFieldPose(c,im,x,y,height,dir,a,flash,unarmed=false){
 const profile=profiles.get(a.hero??(unarmed?'dojo':a.sprite));
 if(!profile?.rig||(!unarmed&&profile.im!==im)||!a.death&&a.aim&&!a.aim.level)return false;
 c.save();
 if(a.death){
  c.globalAlpha*=a.death.opacity;
  drawFallGround(c,x,a.ground??y,height,a.death);
  c.beginPath();c.rect(x-height*1.4,y-height*1.5,height*2.8,height*1.5+9);c.clip();
  if(a.death.time<.07)c.filter='brightness(1.85)';
 }
 c.translate(x,y);c.scale(dir,1);
 if(flash)c.globalAlpha*=.5;
 if(unarmed&&!a.death&&a.hitTime>.31)c.filter='brightness(1.55)';
 else if(unarmed&&a.dojoGuard)c.filter='brightness(.65) sepia(1) hue-rotate(160deg) saturate(2)';
 if(unarmed&&!a.death&&(a.dojoGuard||a.hitTime>.31))paintTinted(c,profile.rig,height,a);
 else paintRig(c,profile.rig,height,a,unarmed);
 c.restore();
 return true;
}
