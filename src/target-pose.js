import {projectPoint} from './depth.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function aimPose(actor){
 if(!actor.aim||actor.aim.level||actor.vehicle||actor.mounted||actor.death)return {angle:0,head:0,turn:1};
 const from=projectPoint(actor.x,actor.y-104,actor.worldGround??actor.ground),to=projectPoint(actor.aim.x,actor.aim.y,actor.aim.ground);
 const dx=Math.abs(to.x-from.x),angle=clamp(Math.atan2(to.y-from.y,Math.max(110,dx)),-.95,.35);
 return {angle,head:angle*.32,turn:1-Math.min(.05,Math.abs((actor.aim.ground??650)-(actor.worldGround??actor.ground??650))/3600)};
}
// A continuous skin deformation: feet are fixed, the belt blends into the
// rotating chest, and every adjacent triangle shares exactly the same edge.
// Retreat reverses the full-body run cycle; it never mirrors the legs alone.
export function aimVertex(x,y,hipX,hipY,transition,angle,turn=1){
 const t=clamp((hipY+transition*.25-y)/transition,0,1),weight=t*t*(3-2*t);
 const dx=x-hipX,dy=y-hipY,c=Math.cos(angle),s=Math.sin(angle);
 return {x:x+weight*(hipX+(dx*c-dy*s)*turn-x),y:y+weight*(hipY+dx*s+dy*c-y)};
}
const cache=new Map();let nextImage=0;const identities=new WeakMap();
export function triangle(c,im,a,b,d,pa,pb,pd){
 const den=(b.x-a.x)*(d.y-a.y)-(d.x-a.x)*(b.y-a.y);
 const m11=((pb.x-pa.x)*(d.y-a.y)-(pd.x-pa.x)*(b.y-a.y))/den;
 const m21=((pd.x-pa.x)*(b.x-a.x)-(pb.x-pa.x)*(d.x-a.x))/den;
 const m12=((pb.y-pa.y)*(d.y-a.y)-(pd.y-pa.y)*(b.y-a.y))/den;
 const m22=((pd.y-pa.y)*(b.x-a.x)-(pb.y-pa.y)*(d.x-a.x))/den;
 // Subpixel overlap prevents antialias seams without separating body regions.
 const cx=(pa.x+pb.x+pd.x)/3,cy=(pa.y+pb.y+pd.y)/3;
 c.save();c.beginPath();for(const [i,p]of [pa,pb,pd].entries()){const dx=p.x-cx,dy=p.y-cy,n=Math.hypot(dx,dy)||1,x=p.x+dx/n*.45,y=p.y+dy/n*.45;i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.clip();
 c.transform(m11,m12,m21,m22,pa.x-m11*a.x-m21*a.y,pa.y-m12*a.x-m22*a.y);c.drawImage(im,0,0);c.restore();
}
export function drawAimedSprite(c,image,sx,sy,width,height,motion={}){
 const pose=aimPose(motion);
 if(!motion.aim||motion.vehicle||motion.duck||motion.rollTime||motion.flipTime||Math.abs(pose.angle)<.01){c.drawImage(image,sx,sy,width,height);return;}
 if(!identities.has(image))identities.set(image,++nextImage);
 const angle=Math.round(pose.angle*50)/50,turn=Math.round(pose.turn*100)/100;
 const hipX=Math.round(-sx/width*image.width),hipY=Math.round((-79*(motion.depthScale||1)-sy)/height*image.height);
 const key=[identities.get(image),angle,turn,hipX,hipY].join(':');let warped=cache.get(key);
 if(!warped){
  const pad=Math.ceil(Math.max(image.width,image.height)*.4),canvas=document.createElement('canvas');canvas.width=image.width+2*pad;canvas.height=image.height+2*pad;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.translate(pad,pad);
  const rows=24,cols=2,point=(x,y)=>aimVertex(x,y,hipX,hipY,image.height*.28,angle,turn);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const x=col*image.width/cols,y=row*image.height/rows,nx=(col+1)*image.width/cols,ny=(row+1)*image.height/rows;
   const a={x,y},b={x:nx,y},d={x,y:ny},e={x:nx,y:ny},pa=point(x,y),pb=point(nx,y),pd=point(x,ny),pe=point(nx,ny);
   triangle(ctx,image,a,b,d,pa,pb,pd);triangle(ctx,image,b,e,d,pb,pe,pd);
  }
  warped={canvas,pad};cache.set(key,warped);if(cache.size>32)cache.delete(cache.keys().next().value);
 }
 const rx=width/image.width,ry=height/image.height;
 c.drawImage(warped.canvas,sx-warped.pad*rx,sy-warped.pad*ry,warped.canvas.width*rx,warped.canvas.height*ry);
}
