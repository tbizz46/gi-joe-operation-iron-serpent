import {swordPose} from './sword-motion.js';
import {paintSword} from './sword-art.js';
import {drawHeldWeapon} from './dojo-weapon-art.js';
import {GUARD_GAP} from './dojo-contact.js';
import {fallingPose} from './death-motion.js';
import {ROLL_DURATION} from './movement.js';
import {STRIDE} from './motion-state.js';
import {characterHeight} from './depth.js';
import {cobraJoints,hem,trim,polygon,paintCape} from './cobra-rig.js';
import {recoilPose} from './recoil.js';

// Local coordinates in the painted, 240-unit tall standing silhouettes.
// Pelvis x/y, near knee x/y, near ankle x, far knee x/y, far ankle x.
// The different builds and equipment need individual joint placements.
const joints={
 ...cobraJoints,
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


// A foot is stationary in world space during contact. The returning foot
// sweeps behind the hips, folds under the body, then reaches for the floor.
function stepAt(phase,along,pace,unit){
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

export function fieldPose(a,height=characterHeight(a)){
 const unit=height/240;
 const {kick,load,angle}=recoilPose(a);
 const {phase=0,along=1,pace=1,retreat=0,crouch=a.duck?1:0}=a.motion??{};
 const air=ease((a.air||0)/56),fall=clamp(((a.vy||0)+520)/1040);
 const planted=a.dojoStance&&a.melee&&!air;
 const low=planted?0:ease(crouch),run=planted?0:ease(a.run||0),stride=run*(1-air);
 const progress=a.flipTime?clamp(1-a.flipTime/(a.flipDuration||.8)):a.rollTime?clamp(1-a.rollTime/ROLL_DURATION):0;
 const tuck=ease(Math.min(progress,1-progress)/.23);
 const spin=clamp((progress-.11)/.78)*Math.PI*2;
 // Armed enemies close with the rifle or a front kick. Time full
 // extension to the same instant the simulation applies contact.
 const melee=a.melee;
 const impact=melee?.impact??melee?.duration*.5;
 const sword=melee?.kind==='sword'?swordPose(melee):null;
 const strike=melee&&!sword?ease(Math.min(melee.time/impact,
   (melee.duration-melee.time)/(melee.duration-impact))):0;
 const reach=(melee?.contact?.distance??GUARD_GAP)/unit;
 const offset=(melee?.contact?.offset??0)/unit;
 const frontKick=melee?.kind==='kick'?strike:0;
 const lunge=strike-frontKick;
 const landing=Math.sin((a.landing||0)*Math.PI);
 const bounce=Math.cos((phase-.16)*4*Math.PI);
 const brace=clamp((a.braceTime||0)*5);
 // Transfer weight from the rear foot to the ball of the forward foot.
 // The shoulders catch up after the pelvis. During a run the armoured
 // chest counters the swinging thigh instead of bouncing as a single block.
 const beat=(a.motion?.beat??0)*Math.PI*2/3;
 const guard=(1-Math.abs(sword?.weight??0))*(1-run)*(1-low)*(1-air)*(1-tuck)*(1-strike)*(1-brace);
 const shift=guard*(Math.sin(beat)*6+Math.sin(beat*2+.4)*1.45);
 const inhale=guard*Math.sin(beat*.75);
 const drive=stride*Math.sin((phase-.08)*Math.PI*2);
 // Sink into the plant on a hard stop, then let the shoulders settle.
 const stop=Math.sin((a.motion?.braking||0)*Math.PI)*(1-air)*(1-low)*(1-strike);
 const hip={
  x:-9+shift+stop*5*(1-2*retreat)+20*lunge-8*frontKick-5*low-4*load-3.1*kick+drive*3,
  y:-115+stop*8+7*lunge+stride*(8+5.5*bounce*pace)+low*63+landing*18+air*12
    +guard*(2-2.7*Math.cos(beat*2-.42))-2*inhale+5.3*load-1.1*kick
 };
 // On impact the head and shoulders snap away first. Weight then
 // drops into the knees and settles, keeping the support boot planted.
 const hit=a.dojoStance&&!a.death?(a.hitPhase??1):1;
 const recoil=ease((hit-.04)/.19)*(1-ease((hit-.23)/.77));
 const away=recoil*(a.dir||1)*(a.hitDirection||1);
 let tilt=angle;
 if(a.dojoStance){
  // Sink into a guard. Drive off the rear leg for punches and shift
  // weight over the supporting foot before unfolding the kicking knee.
  hip.y+=(1-air)*(1-low)*(8+4*lunge-10*frontKick);
  const extension=a.punchArt?Math.max(-14,Math.min(21,reach-28-a.punchArt.reach)):10;
  hip.x+=(extension-20)*lunge+12*away;
  hip.y+=13*Math.sin(Math.PI*hit)**2+offset*lunge*.34;
  tilt+=away*.245+Math.atan2(offset*.66,reach)*lunge;
 }
 if(sword){
  const drive=Math.max(0,sword.weight);
  hip.x+=12*sword.weight+drive*18;
  hip.y+=4+8*drive+offset*drive*.25;
  tilt+=Math.atan2(offset*.75,reach)*drive;
 }
 hip.x=mix(hip.x,-40,tuck);
 hip.y=mix(hip.y,-55,tuck);
 const lean=.097+(sword?sword.turn*.17-.075:0)+.09*stride+.055*brace+.11*low+.09*landing-.091*kick+(a.dojoStance?.035:.19)*lunge-.24*frontKick
   +.043*stop-.024*drive+.035*guard*Math.sin(beat-.9)-.014*inhale;
 const legs=[1,-1].map(side=>{
  const step=stepAt((phase+(side<0?.5:0))%1,along,pace,unit);
  const lead=a.motion?.switchLead?side<0:side>0;
  const start={x:hip.x+mix(lead?14:-14,side*8,run),y:hip.y};
  const idle=lead?43:-67;
  // Strafe with a wider base. Retreating uses a lower heel recovery.
  const spread=side*(1-along)*39;
  let x=mix(idle,step.x-5+spread,run);
  let lift=run*step.lift*(1-.43*retreat),pitch=run*step.pitch*(1-.67*retreat);
  // Keep the forward foot under the knee in a low guard.
  x=mix(x,(lead?43:-83)+run*step.x*.35,low);
  lift=lift*(1-.85*low)+(lead?0:11*low);pitch=mix(pitch,lead?0:.84,low);
  x=mix(x,lead?mix(24,49,fall):mix(-73,-48,fall),air);
  lift=mix(lift,lead?mix(32,4,fall):mix(25,40,fall),air);
  pitch=mix(pitch,lead?.22:1.03,air);
  if(a.dojoStance&&!air&&!tuck){
   // Shorter dojo strides keep one foot in contact between steps.
   const other=stepAt((phase+(side>0?.5:0))%1,along,pace,unit);
   const contact=Math.min(step.lift,other.lift);
   lift=Math.max(0,lift-contact*run*(1-.43*retreat)*(1-.85*low));
   pitch*=Math.min(1,lift/12);
  }
  if(lead&&frontKick){
   const chamber=ease(frontKick*2.5);
   x=mix(mix(x,26,chamber),106,ease((frontKick-.4)/.6));
   lift=mix(lift,47,chamber)+27*frontKick;
   pitch=mix(pitch,-1.2,frontKick);
   if(a.dojoStance){
    // The tip of the raised boot meets the opponent's torso.
    x+=(reach-43-106)*ease((frontKick-.4)/.6);
    lift+=(18-offset)*frontKick;
   }
  }else if(frontKick&&!a.dojoStance){
   x=mix(x,-42,frontKick);
  }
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
 // As the hips ascend the ladder, alternate the load on each boot.
 // Offsets are relative to the rising body, not the runway below.
 if(a.climb>0){
  const t=a.climb,up=ease(t*6),stride=Math.sin(t*Math.PI*3);
  hip.y=mix(hip.y,-84,up);
  for(const [i,leg] of legs.entries()){
   const lead=i?-1:1,step=stride*lead;
   leg.start.y=hip.y;
   leg.ankle.x=mix(leg.ankle.x,lead*26-12+step*12,up);
   leg.ankle.y=mix(leg.ankle.y,-21-27*step,up);
   leg.knee.x=mix(leg.knee.x,leg.start.x+37+step*8,up);
   leg.knee.y=mix(leg.knee.y,-55-27*step,up);
   leg.pitch=mix(leg.pitch,.28-.34*step,up);
  }
 }
 const pose={hip,legs,lean,tuck,spin,angle:tilt,sword};
 return a.death?fallingPose(pose,a.death,a.dir||1):pose;
}

export function fieldSocket(id,a,tip){
 const belt=joints[id]?.[1]??120;
 const {hip,lean,angle}=fieldPose(a),unit=characterHeight(a)/240;
 // Apply the exact belt pivot and shoulder lean used by paintRig.
 const dy=tip.y-belt,dx=tip.x-lean*dy;
 const cos=Math.cos(angle),sin=Math.sin(angle);
 const reach=(hip.x+dx*cos-dy*sin)*unit;
 const rise=-(hip.y+dx*sin+dy*cos)*unit;
 const carry=(hip.x+(20-lean*dy)*cos-dy*sin)*unit;
 return {reach,rise,angle,carry,carryRise:rise+(reach-carry)*Math.tan(angle)};
}

// Cache overlapping pieces once, at source resolution. Rounded cuts keep
// kneepads over the shin and the utility belt over both rotating thighs.
export function makeRig(im,id,guard){
 if(!joints[id])return;
 const [cx,cy,nx,ny,na,fx,fy,fa]=joints[id];
 const scale=im.height/240,w=im.width/scale;
 function part(left,top,right,bottom,mask,source=im,outline){
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil((right-left)*scale);canvas.height=Math.ceil((bottom-top)*scale);
  const c=canvas.getContext('2d');
  c.scale(scale,scale);c.translate(-left,-top);
  if(outline){c.beginPath();polygon(c,outline);c.clip();}
  c.beginPath();mask(c);c.clip();
  const width=source.width*240/source.height;
  c.drawImage(source,-width/2,0,width,240);
  return {canvas,left,top,width:canvas.width/scale,height:canvas.height/scale};
 }
 const torso=(source,cx,cy)=>part(-120,0,120,hem[id]?196:cy+14,c=>{
  if(hem[id])return polygon(c,[[-120,0],...hem[id],[120,0]]);
  c.moveTo(-120,0);c.lineTo(120,0);c.lineTo(120,cy-7);
  c.lineTo(cx+28,cy-7);c.quadraticCurveTo(cx,cy+28,cx-30,cy-7);c.lineTo(-120,cy-7);
 },source);
 const body=torso(im,cx,cy);
 const cape=id===19&&part(-90,37,-9,225,c=>polygon(c,[[-90,37],[-41,37],[-14,103],[-38,151],[-48,192],[-48,222],[-90,222]]));
 const guardX=({duke:-10,scarlett:-9,snake:-12,roadblock:-12,flint:-12,ladyjaye:-13,
   gungho:-7,beachhead:-14,shipwreck:-9,stalker:-13,doc:-4,jinx:-13,sarge:-15})[id];
 const unarmed=guard&&torso(guard,guardX,127);
 // Find the boot shaft and floor in each illustration. Rear boots
 // are foreshortened in a three-quarter guard and have a different
 // ankle and heel from the lead boot. Keep both original silhouettes.
 const pixels=im.getContext('2d').getImageData(0,0,im.width,im.height).data;
 const legs=[[fx,fy,fa,1],[nx,ny,na,-1]].map(([x,y,foot,side])=>{
  const hip={x:cx+side*14,y:cy},knee={x,y};
  const split=id===21?5:cx;
  const left=side>0?split:-w/2,right=side>0?w/2:split;
  let sole=0,total=0,weight=0;
  for(let row=Math.floor(scale*208);row<im.height;row++){
   for(let col=Math.max(0,Math.floor((left+w/2)*scale));col<Math.min(im.width,(right+w/2)*scale);col++){
    if(pixels[4*(row*im.width+col)+3]<150)continue;
    sole=row;
    const px=col/scale-w/2;
    if(row<scale*216&&Math.abs(px-foot)<24){total+=px;weight++;}
   }
  }
  const ax=weight?total/weight:foot,ay=sole?sole/scale-18:220;
  const ankle={x:ax,y:ay};
  const narrow=id===21||id===16;
  const radius=narrow?10:17;
  const thigh=part(left,cy-10,right,y+18,c=>{
   c.moveTo(left,cy+5);c.lineTo(hip.x-14,cy-8);c.lineTo(hip.x+14,cy-8);
   c.lineTo(right,cy+5);
   c.lineTo(Math.min(right,x+radius+4),y);c.lineTo(Math.max(left,x-radius-4),y);c.closePath();
   c.moveTo(x+radius,y);c.arc(x,y,radius,0,Math.PI*2);
  },im,trim[id]);
  const shin=part(left,y-14,right,ay+7,c=>{
   const r=narrow?11:22;
   polygon(c,[[x-r,y-2],[x+r,y-2],[ax+r*.76,ay-6],[ax-r*.76,ay-6]]);
   c.moveTo(ax+12,ay-6);c.arc(ax,ay-6,12,0,Math.PI*2);
   c.moveTo(x+14,y);c.arc(x,y,14,0,Math.PI*2);
  },im,trim[id]);
  const boot=part(left,ay-13,right,240,c=>{
   c.moveTo(left,ay+1);c.lineTo(ax-12,ay-5);
   c.quadraticCurveTo(ax,ay-21,ax+12,ay-5);
   c.lineTo(right,ay+1);c.lineTo(right,240);c.lineTo(left,240);c.closePath();
  },im,trim[id]);
  return {hip,knee,ankle,thigh,shin,boot};
 });
 return {body,cx,cy,legs,unarmed,guardX,cape};
}

function place(c,part,origin){
 c.drawImage(part.canvas,part.left-origin.x,part.top-origin.y,part.width,part.height);
}
function limb(c,part,from,to,start,end,unit){
 const dx=end.x-start.x,dy=end.y-start.y,sx=to.x-from.x,sy=to.y-from.y;
 c.save();c.translate(start.x,start.y);c.rotate(Math.atan2(dy,dx));
 c.scale(Math.hypot(dx,dy)/Math.hypot(sx,sy),unit);
 c.rotate(-Math.atan2(sy,sx));place(c,part,from);c.restore();
}
export function paintLeg(c,rig,i,{start,knee,ankle,pitch},unit=1){
 const art=rig.legs[i];
 c.save();c.translate(ankle.x,ankle.y);c.rotate(pitch);c.scale(unit,unit);
 place(c,art.boot,art.ankle);c.restore();
 limb(c,art.shin,art.knee,art.ankle,knee,ankle,unit);
 limb(c,art.thigh,art.hip,art.knee,start,knee,unit);
}
export function paintRig(c,rig,height,a,unarmed){
 const {hip,lean,legs,spin,tuck,angle,sword}=a.bodyPose??fieldPose(a,height);
 c.save();c.scale(height/240,height/240);
 if(spin){
  // The tucked shoulders have a larger rolling radius than the shins.
  const support=12*Math.sin(spin)**2+7*Math.sin(spin)-7*Math.max(0,-Math.cos(spin));
  c.translate(0,-78+(a.flipTime?0:support));c.rotate(spin);c.translate(0,78);
 }
 if(rig.cape&&!a.death)paintCape(c,rig,hip,a);
 legs.forEach((leg,i)=>paintLeg(c,rig,i,leg));
 c.translate(hip.x,hip.y);c.rotate(tuck*.72+angle);c.transform(1,0,-lean*(1-tuck),1,0,0);
 if(sword&&a.swordArt){
  paintSword(c,a.swordArt,sword);
  c.restore();
  return;
 }
 if(a.punchArt){
  const {image,x,y,scale}=a.punchArt;
  c.drawImage(image,-x*scale,-y*scale,image.width*scale,image.height*scale);
  c.translate(a.punchArt.reach-11,a.punchArt.handY);
  drawHeldWeapon(c,a.melee);
  c.restore();
  return;
 }
 const guard=rig.unarmed&&(unarmed||a.rollTime>0);
 const torso=guard?rig.unarmed:rig.body;
 const origin=guard?{x:rig.guardX,y:127}:{x:rig.cx,y:rig.cy};
 if(a.death&&!unarmed&&![21,22].includes(a.sprite)){
  // The forward forearm and barrel swing down across the lap as the
  // grip relaxes. Overlap the two cuts at the elbow.
  const lower=ease((a.death.fall-.21)/.79);
  const joint=17;
  c.save();c.beginPath();c.rect(-160,-152,320,292);c.rect(34,-55,120,42);c.rect(46,-70,108,15);c.clip('evenodd');
  place(c,torso,origin);c.restore();
  c.save();c.translate(joint,-44);c.rotate(lower*1.44);c.translate(-joint,44);
  c.beginPath();c.rect(joint-9,-55,144,42);c.rect(46,-70,108,15);c.clip();
  place(c,torso,origin);c.restore();
 }else place(c,torso,origin);
 c.restore();
}
