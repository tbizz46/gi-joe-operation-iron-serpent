import {FLOOR_HORIZON} from './depth.js';
// Expand the painted foreground into a continuous belt-scroller playfield.
// The distant scenery stays above the rear walking lane at y=500.
export function drawWorldBackground(ctx,image,camera,{flight=false,title=false,organic=false}={}){
 const x=-Math.min(220,camera*.1),width=1660;
 if(flight||title){ctx.drawImage(image,x,0,width,800);return;}
 const horizon=image.naturalHeight*(organic?.735:.79),floorEnd=image.naturalHeight*(organic?.845:1);
 ctx.drawImage(image,0,0,image.naturalWidth,horizon,x,0,width,FLOOR_HORIZON);
 ctx.drawImage(image,0,horizon,image.naturalWidth,floorEnd-horizon,x,FLOOR_HORIZON,width,800-FLOOR_HORIZON);
 const shade=ctx.createLinearGradient(0,FLOOR_HORIZON,0,800);shade.addColorStop(0,'#09130d22');shade.addColorStop(.35,'#09130d00');shade.addColorStop(1,'#09130d20');ctx.fillStyle=shade;ctx.fillRect(0,FLOOR_HORIZON,1440,800-FLOOR_HORIZON);
}
