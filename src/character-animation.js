import { drawActionPose } from './action-atlas.js';
import { drawRunPose } from './run-atlas.js';
// Pythona uses a cutout rig of her original painted sprite. Hip and knee
// pivots animate the suit itself; jump/flip poses retain the same artwork.
function drawPythona(ctx,image,x,y,height,dir,motion){
 const w=height*image.width/image.height,h=height,cycle=(motion.pose?.cycle||motion.clock||0)/.7*Math.PI*2;
 ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
 if(motion.flipTime>0){const p=1-motion.flipTime/(motion.flipDuration||.8);ctx.translate(0,-h*.45);ctx.rotate(p*Math.PI*2);ctx.drawImage(image,-w*.34,-h*.36,w*.68,h*.68);}
 else if((motion.run||0)>.03||(motion.air||0)>1){
  for(const [i,offset]of [[0,Math.PI],[1,0]]){const angle=motion.air>1?(i?-.65:.65):Math.sin(cycle+offset)*.65;ctx.save();ctx.translate((i?1:-1)*w*.12,-h*.49);ctx.rotate(angle);
   const sx=i?image.width*.45:0,sw=i?image.width*.55:image.width*.55;
   ctx.drawImage(image,sx,image.height*.49,sw,image.height*.25,-w*.23,0,w*.55,h*.25);
   ctx.translate(0,h*.24);ctx.rotate(-Math.max(0,Math.sin(cycle+offset+1))*.95);
   ctx.drawImage(image,sx,image.height*.73,sw,image.height*.27,-w*.23,0,w*.55,h*.27);ctx.restore();
  }
  ctx.drawImage(image,0,0,image.width,image.height*.53,-w/2,-h,w,h*.53);
 }else ctx.drawImage(image,-w/2,-h,w,h);
 ctx.restore();
}

export function drawCharacter(ctx,image,index,x,y,height,dir,motion={},flash=false){
 if(!image?.complete||!image.naturalWidth)return;
 const air=motion.air||0,run=motion.run||0,landing=motion.landing||0;
 const hit=motion.hitTime||0,recoil=motion.recoilTime||0;x+=(motion.hitDirection||1)*Math.sin(hit/.23*Math.PI)*9-dir*recoil*25;y-=Math.sin(hit/.23*Math.PI)*3;
 ctx.save();ctx.fillStyle=`rgba(0,0,0,${.3*Math.max(.35,1-air/240)})`;ctx.beginPath();ctx.ellipse(x,(motion.ground??650)+2,height*(.22-air/1800),height*.035,0,0,Math.PI*2);ctx.fill();ctx.restore();
 ctx.save();if(hit>.17)ctx.filter='brightness(2.3) saturate(.2)';
 if(index===21){drawPythona(ctx,image,x,y,height,dir,motion);ctx.restore();return;}
 if(drawActionPose(ctx,index,x,y,height,dir,motion,flash)){ctx.restore();return;}
 const active=air>1||run>.03;
 if(active&&drawRunPose(ctx,index,x,y,height,dir,motion,flash)){ctx.restore();return;}
 ctx.save();ctx.translate(x,y);ctx.scale(dir*(1+landing*.035),1-landing*.08);ctx.globalAlpha=flash?.5:1;
 const width=height*image.naturalWidth/image.naturalHeight;
 ctx.drawImage(image,-width/2,-height+Math.sin(motion.clock||0)*height*.003,width,height);ctx.restore();ctx.restore();
}

export { advanceMotion } from './motion-state.js';
