// Ground displacement, rather than a wall clock, drives wheels and track rollers.
// This keeps parked vehicles still and preserves phase across turns and pauses.
export function advanceRunningGear(actor,oldX,oldGround){
 const dx=actor.x-oldX,dg=(actor.ground??oldGround)-oldGround;
 const distance=Math.hypot(dx,dg),sign=Math.abs(dx)>.001?Math.sign(dx):Math.sign(dg);
 actor.wheelTravel=(actor.wheelTravel||0)+distance*sign;
 return actor.wheelTravel;
}
// Normalized centres/radii are registered against the trimmed painted artwork.
export const wheels={
 vamp:[[.197,.815,.071],[.739,.83,.073]],
 stinger:[[.175,.81,.07],[.744,.82,.074]],
 ram:[[.164,.76,.087],[.818,.76,.087]],
 mobat:[[.15,.85,.034],[.25,.85,.034],[.35,.85,.034],[.46,.85,.034],[.57,.85,.034],[.68,.85,.034]],
 ferret:[[.153,.746,.075],[.73,.75,.078]],
 asp:[[.192,.815,.077]],
 awe:[[.125,.797,.071],[.716,.807,.076]],
};
export function drawWheelHubs(ctx,image,width,height,type,travel=0,dir=1){
 for(const [nx,ny,nr]of wheels[type]||[]){
  const sx=nx*image.width,sy=ny*image.height,r=nr*image.width;
  const x=-width/2+nx*width,y=-height+ny*height,radius=nr*width;
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.clip();
  ctx.rotate(travel/Math.max(10,radius*1.55)*dir);
  ctx.drawImage(image,sx-r,sy-r,r*2,r*2,-radius,-radius,radius*2,radius*2);ctx.restore();
 }
}
