import {ROLL_DURATION} from './movement.js';
import {STRIDE} from './motion-state.js';
import {HERO_HEIGHT} from './depth.js';

// Local coordinates in the painted, 240-unit tall standing silhouettes.
// Pelvis x/y, near knee x/y, near ankle x, far knee x/y, far ankle x.
// The different builds and equipment need individual joint placements.
const joints={
 duke:      [-12,119,-40,163,-62, 29,159, 27],
 scarlett:  [-12,119,-35,159,-57, 24,161, 30],
 snake:     [-13,120,-39,165,-62, 34,163, 33],
 roadblock: [ -8,119,-42,162,-71, 39,159, 40],
 flint:     [ -7,120,-39,162,-70, 34,162, 41],
 ladyjaye:  [ -9,120,-35,164,-67, 35,161, 45],
 gungho:    [ -5,119,-41,161,-72, 41,163, 45],
 beachhead: [ -5,119,-38,161,-69, 41,163, 50],
 shipwreck: [-13,120,-44,163,-71, 32,161, 42],
 stalker:   [ -9,118,-43,162,-70, 35,161, 46],
 doc:       [-10,119,-40,165,-70, 36,161, 45],
 jinx:      [ -6,118,-39,164,-68, 38,163, 46],
 sarge:     [-14,129,-43,169,-68, 23,169, 36]
};
const mix=(x,y,t)=>x+(y-x)*t;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const unit=HERO_HEIGHT/240;

// A foot is stationary in world space during contact. The returning foot
// sweeps behind the hips, folds under the body, then reaches for the floor.
function stepAt(phase,along,pace){
 const contact=.38;
 const width=STRIDE/unit*(.55+.45*pace)*(.22+.78*along);
 if(phase<contact)return {x:width*(contact/2-phase),lift:0,pitch:0};
 const t=(phase-contact)/(1-contact);
 // Cubic tangents meet the ground at road speed. Heel lift peaks
 // behind the hips, well before the ankle passes the planted foot.
 const curve=(a,b,c,d,u)=>a*(1-u)**3+3*b*u*(1-u)**2+3*c*u*u*(1-u)+d*u**3;
 const reach=t<.5?curve(-.19,-.293,-.32,-.15,2*t):curve(-.15,.02,.293,.19,2*t-1);
 const lift=t<.5?curve(0,18,52,45,2*t):curve(45,38,5,0,2*t-1);
 return {x:width*reach,lift:lift*(.35+.65*pace),pitch:lift*(1.38-t)/45};
}

export function fieldPose(a){
 const {phase=0,along=1,pace=1,retreat=0,crouch=a.duck?1:0}=a.motion??{};
 const air=ease((a.air||0)/56),fall=clamp(((a.vy||0)+520)/1040);
 const low=ease(crouch),run=ease(a.run||0),stride=run*(1-air);
 const progress=a.rollTime?clamp(1-a.rollTime/ROLL_DURATION):0;
 const tuck=ease(Math.min(progress,1-progress)/.23);
 const spin=clamp((progress-.11)/.78)*Math.PI*2;
 const landing=Math.sin((a.landing||0)*Math.PI);
 const bounce=Math.cos((phase-.16)*4*Math.PI);
 const brace=clamp((a.braceTime||0)*5);
 const breathe=Math.sin((a.clock||0)*1.45)*(1-run)*(1-brace)*1.5;
 const hip={
  x:-8-5*low+stride*1.8*Math.sin(phase*2*Math.PI),
  y:-109+stride*(2+6*bounce*pace)+low*57+landing*15+air*6+breathe
 };
 hip.x=mix(hip.x,-40,tuck);
 hip.y=mix(hip.y,-55,tuck);
 const lean=.114+.068*stride+.04*brace+.09*low+.05*landing;
 const legs=[1,-1].map(side=>{
  const step=stepAt((phase+(side<0?.5:0))%1,along,pace);
  const lead=a.motion?.switchLead?side<0:side>0;
  const start={x:hip.x+mix(lead?14:-14,side*8,run),y:hip.y};
  const idle=lead?51:-67;
  // Strafe with a wider base. Retreating uses a lower heel recovery.
  const spread=side*(1-along)*39;
  let x=mix(idle,step.x-5+spread,run);
  let lift=run*step.lift*(1-.43*retreat),pitch=run*step.pitch*(1-.67*retreat);
  // Keep the forward foot under the knee in a low guard.
  x=mix(x,(lead?51:-83)+run*step.x*.35,low);
  lift=lift*(1-.85*low)+(lead?0:11*low);pitch=mix(pitch,lead?0:.84,low);
  x=mix(x,lead?mix(24,49,fall):mix(-73,-48,fall),air);
  lift=mix(lift,lead?mix(32,4,fall):mix(25,40,fall),air);
  pitch=mix(pitch,lead?.22:1.03,air);
  const ankle={x:mix(x,lead?0:-29,tuck),y:mix(-18-lift,lead?-27:-24,tuck)};
  pitch=mix(pitch,lead?.06:.44,tuck);
  // Two-link inverse kinematics, positive bend points towards the enemy.
  const dx=ankle.x-start.x,dy=ankle.y-start.y,length=Math.hypot(dx,dy)||1;
  // Ease into extension so a nearly straight knee never snaps backward.
  const bend=55*55-length*length/4;
  const normal=Math.sqrt(bend>144?bend:144*Math.exp((bend-144)/144))/length;
  const knee={x:start.x+dx*.5+dy*normal,y:Math.min(-17,start.y+dy*.5-dx*normal)};
  return {start,knee,ankle,pitch};
 });
 return {hip,legs,lean,tuck,spin};
}

export function fieldSocket(id,a,tip){
 const [,belt]=joints[id];
 const {hip,lean}=fieldPose(a);
 return {reach:(hip.x+tip.x+lean*(belt-tip.y))*unit,rise:(belt-tip.y-hip.y)*unit};
}

// Cache overlapping pieces once, at source resolution. Rounded cuts keep
// kneepads over the shin and the utility belt over both rotating thighs.
export function makeRig(im,id,guard){
 if(!joints[id])return;
 const [cx,cy,nx,ny,na,fx,fy,fa]=joints[id];
 const scale=im.height/240,w=im.width/scale;
 function part(left,top,right,bottom,mask,source=im){
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil((right-left)*scale);canvas.height=Math.ceil((bottom-top)*scale);
  const c=canvas.getContext('2d');
  c.scale(scale,scale);c.translate(-left,-top);
  c.beginPath();mask(c);c.clip();
  const width=source.width*240/source.height;
  c.drawImage(source,-width/2,0,width,240);
  return {canvas,left,top,width:canvas.width/scale,height:canvas.height/scale};
 }
 const torso=(source,cx,cy)=>part(-120,0,120,cy+14,c=>{
  c.moveTo(-120,0);c.lineTo(120,0);c.lineTo(120,cy-7);
  c.lineTo(cx+28,cy-7);c.quadraticCurveTo(cx,cy+28,cx-30,cy-7);c.lineTo(-120,cy-7);
 },source);
 const body=torso(im,cx,cy);
 const guardX=({duke:-10,scarlett:-9,snake:-12,roadblock:-12,flint:-12,ladyjaye:-13,
   gungho:-7,beachhead:-14,shipwreck:-9,stalker:-13,doc:-4,jinx:-13,sarge:-15})[id];
 const unarmed=guard&&torso(guard,guardX,127);
 const legs=[[fx,fy,fa,1],[nx,ny,na,-1]].map(([x,y,foot,side])=>{
  const hip={x:cx+side*14,y:cy},knee={x,y},ankle={x:foot,y:220};
  const left=side>0?cx:-w/2,right=side>0?w/2:cx;
  const thigh=part(left,cy-10,right,y+18,c=>{
   c.moveTo(left,cy+5);c.lineTo(hip.x-14,cy-8);c.lineTo(hip.x+14,cy-8);
   c.lineTo(right,cy+5);c.lineTo(right,y);c.lineTo(left,y);c.closePath();
   c.moveTo(x+17,y);c.arc(x,y,17,0,Math.PI*2);
  });
  const shin=part(left,y-14,right,224,c=>{
   c.rect(left,y-2,right-left,213-y);
   c.moveTo(foot+12,211);c.arc(foot,211,12,0,Math.PI*2);
   c.moveTo(x+14,y);c.arc(x,y,14,0,Math.PI*2);
  });
  const boot=side>0&&part(left,206,right,240,c=>c.rect(left,206,right-left,34));
  return {hip,knee,ankle,thigh,shin,boot};
 });
 return {body,cx,cy,legs,unarmed,guardX};
}

function place(c,part,origin){
 c.drawImage(part.canvas,part.left-origin.x,part.top-origin.y,part.width,part.height);
}
function limb(c,part,from,to,start,end){
 const dx=end.x-start.x,dy=end.y-start.y,sx=to.x-from.x,sy=to.y-from.y;
 c.save();c.translate(start.x,start.y);c.rotate(Math.atan2(dy,dx));
 c.scale(Math.hypot(dx,dy)/Math.hypot(sx,sy),1);
 c.rotate(-Math.atan2(sy,sx));place(c,part,from);c.restore();
}
export function paintRig(c,rig,height,a,unarmed){
 const {hip,lean,legs,spin,tuck}=fieldPose(a);
 c.save();c.scale(height/240,height/240);
 if(spin){
  // The tucked shoulders have a larger rolling radius than the shins.
  const support=12*Math.sin(spin)**2+7*Math.sin(spin)-7*Math.max(0,-Math.cos(spin));
  c.translate(0,-78+support);c.rotate(spin);c.translate(0,78);
 }
 legs.forEach(({start,knee,ankle,pitch},i)=>{
  const art=rig.legs[i];
  c.save();c.translate(ankle.x,ankle.y);c.rotate(pitch);
  place(c,rig.legs[0].boot,rig.legs[0].ankle);c.restore();
  limb(c,art.shin,art.knee,art.ankle,knee,ankle);
  limb(c,art.thigh,art.hip,art.knee,start,knee);
 });
 c.translate(hip.x,hip.y);c.rotate(tuck*.72);c.transform(1,0,-lean*(1-tuck),1,0,0);
 if(rig.unarmed&&(unarmed||a.rollTime>0))place(c,rig.unarmed,{x:rig.guardX,y:127});
 else place(c,rig.body,{x:rig.cx,y:rig.cy});
 c.restore();
}
