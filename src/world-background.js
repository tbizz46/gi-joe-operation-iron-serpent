import {FLOOR_HORIZON,groundAtScreen,depthScale,projectPoint} from './depth.js';
// Expand the painted foreground into a continuous belt-scroller playfield.
// The distant scenery stays above the rear walking lane at y=500.
export function drawWorldBackground(ctx,image,camera,{flight=false,title=false,organic=false}={}){
 const x=-Math.min(220,camera*.1),width=1660;
 if(flight||title){ctx.drawImage(image,x,0,width,800);return;}
 const horizon=image.naturalHeight*(organic?.735:.79),floorEnd=image.naturalHeight*(organic?.845:1);
 ctx.drawImage(image,0,0,image.naturalWidth,horizon,x,0,width,FLOOR_HORIZON);
 // Each road strip scrolls at its own projected world speed, matching loot
 // and actors instead of sliding underneath them at backdrop-parallax speed.
 for(let y=FLOOR_HORIZON;y<800;y+=2){const h=Math.min(2,800-y),ground=groundAtScreen(y+h/2),scale=depthScale(ground),tileWidth=1440*scale,origin=projectPoint(0,ground,ground,camera).x,sy=horizon+(y-FLOOR_HORIZON)/(800-FLOOR_HORIZON)*(floorEnd-horizon),sh=h/(800-FLOOR_HORIZON)*(floorEnd-horizon);
  const first=Math.floor(-origin/tileWidth);for(let tile=first;origin+tile*tileWidth<1440;tile++){const tx=origin+tile*tileWidth;ctx.save();ctx.translate(tx+(Math.abs(tile)%2?tileWidth:0),y);if(Math.abs(tile)%2)ctx.scale(-1,1);ctx.drawImage(image,0,sy,image.naturalWidth,sh,0,0,tileWidth,h+.4);ctx.restore();}
 }
 const shade=ctx.createLinearGradient(0,FLOOR_HORIZON,0,800);shade.addColorStop(0,'#09130d22');shade.addColorStop(.35,'#09130d00');shade.addColorStop(1,'#09130d20');ctx.fillStyle=shade;ctx.fillRect(0,FLOOR_HORIZON,1440,800-FLOOR_HORIZON);
}
