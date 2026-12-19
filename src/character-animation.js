import {drawReadyPose,drawFieldPose,drawFooting} from './fighting-stance.js';
import {drawSpecialPose} from './special-art.js';
import {drawInstructorAction} from './instructor.js';
import {drawNemesisFlight} from './biological-art.js';
import {drawAimedSprite} from './target-pose.js';
import {drawMelee} from './melee-art.js';
import { drawActionPose,recordFlip } from './action-atlas.js';
import { drawRunPose,recordStride } from './run-atlas.js';
import {hitPose} from './combat-feedback.js';
export function drawCharacter(ctx,image,index,x,y,height,dir,motion={},flash=false){
 if(!image?.complete||!image.naturalWidth)return;
 if(motion.death&&drawFieldPose(ctx,image,x,y,height,dir,motion,false))return;
 if(motion.death){const d=motion.death,w=height*image.width/image.height;ctx.save();ctx.globalAlpha=d.opacity;ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(x,motion.ground??y,height*.45,8*(motion.depthScale||1),0,0,Math.PI*2);ctx.fill();ctx.translate(x,y);ctx.rotate(d.angle);ctx.scale(dir,1);ctx.drawImage(image,-w/2,-height,w,height);ctx.restore();return;}
 const air=motion.air||0,run=motion.run||0,landing=motion.landing||0;
 const pose=hitPose(motion,motion.depthScale||1);x+=pose.x;y+=pose.y;
 const armedMelee=!motion.hero&&index!==21&&index!==22;
 const articulated=(!motion.melee||armedMelee)&&!(motion.specialTime>0||motion.climb>0);
 const bodyPose=drawFooting(ctx,x,y,height,dir,motion,articulated);
 ctx.save();if(pose.flash)ctx.filter='brightness(2.5) saturate(.25)';
 if(motion.specialTime>0&&drawSpecialPose(ctx,x,y,height,dir,motion)){ctx.restore();return;}
 if(drawNemesisFlight(ctx,x,y,height,dir,motion)){ctx.restore();return;}
 if((!motion.melee||armedMelee)&&drawFieldPose(ctx,image,x,y,height,dir,{...motion,bodyPose},flash)){
  if(motion.flipTime>0)recordFlip(index,1-motion.flipTime/(motion.flipDuration||.8));
  else if(run>.03||air>1)recordStride(index,motion.motion?.phase??0);
  ctx.restore();return;
 }
 if(index===34&&drawInstructorAction(ctx,x,y,height,dir,motion)){ctx.restore();return;}
 if(drawMelee(ctx,image,index,x,y,height,dir,motion)){ctx.restore();return;}
 if(drawActionPose(ctx,index,x,y,height,dir,motion,flash)){ctx.restore();return;}
 const active=air>1||run>.03;
 if(active&&drawRunPose(ctx,index,x,y,height,dir,motion,flash)){ctx.restore();return;}
 ctx.save();ctx.translate(x,y);ctx.scale(dir*(1+landing*.035),1-landing*.08);ctx.globalAlpha=flash?.5:1;
 const width=height*image.naturalWidth/image.naturalHeight;
 if(!drawReadyPose(ctx,image,height,motion))drawAimedSprite(ctx,image,-width*(image.stanceAnchor??.5),-height+Math.sin(motion.clock||0)*height*.003,width,height,motion);ctx.restore();ctx.restore();
}

export { advanceMotion } from './motion-state.js';
