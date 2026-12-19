// The simulation owns contact (1). The draw, cut and recovery share the
// same beats for a regular slash and the much faster blade dash.
// beat, sword hand xy, elbow xy, blade radians, chest turn, weight, free hand xy
const keys=[
 [0,    10,-45,-34,-37, -.77,  0,  0, -7,-29],
 [.19,  10,-45,-34,-37, -.77,  0,  0, -7,-29],
 [.36, -34,-23,-54,-45,-1.83, -.5,-.5,  9,-35],
 [.56, -94,-39,-58,-53,-2.76, -1, -1,  3,-36],
 [.66, -96,-42,-59,-56,-2.78, -1, -1,  3,-36],
 [.79, -68,-93,-54,-68,-2.51,-.6,-.5, 18,-37],
 [.89,  15,-110,-16,-77,-1.53,.36,.4, 28,-35],
 [1,    90,-47, 44,-53,  .09,  1,  1, 17,-31],
 [1.19, 68,-16, 27,-29,  .52, .9,.96,  6,-30],
 [1.38, 51,-18,  6,-26,  .57, .6,.65,  5,-28],
 [1.66, 19,-35,-24,-28, -.28, .2,.18, -3,-26],
 [1.88, 10,-45,-34,-37, -.77,  0,  0, -7,-29],
 [2,    10,-45,-34,-37, -.77,  0,  0, -7,-29]
];

// Continuous tangent at passing keys, zero velocity at holds and reversals.
function sample(t){
 let i=1;
 while(keys[i][0]<t)i++;
 const b=keys[i-1],c=keys[i],a=keys[i-2]||b,d=keys[i+1]||c;
 const span=c[0]-b[0],u=(t-b[0])/span;
 const slope=(x,y,z,j)=>(z[j]-y[j])*(y[j]-x[j])>0?(z[j]-x[j])/(z[0]-x[0]):0;
 return b.map((v,j)=>v+(c[j]-v)*u*u*(3-2*u)+span*u*(1-u)*
  ((1-u)*slope(a,b,c,j)-u*slope(b,c,d,j)));
}
const clamp=t=>Math.max(0,Math.min(1,t));
export function swordPose(move){
 const {time,impact,duration}=move;
 const beat=time===0?0:time<impact?clamp(time/impact):1+clamp((time-impact)/(duration-impact));
 const [,x,y,ex,ey,angle,turn,weight,fx,fy]=sample(beat);
 const grip=clamp(Math.max((.36-beat)/.17,(beat-1.55)/.33));
 const offHand={x:fx+grip*(x-23*Math.cos(angle)-fx),y:fy+grip*(y-23*Math.sin(angle)-fy)};
 const shoulder={x:22+turn*3,y:-67};
 // Keep the off elbow outside the ribcage as that hand releases the hilt.
 const dx=offHand.x-shoulder.x,dy=offHand.y-shoulder.y,len=Math.hypot(dx,dy);
 const bend=Math.sqrt(Math.max(0,39**2-len**2/4))/len;
 return {
  hand:{x,y},elbow:{x:ex,y:ey},shoulder:{x:-19+turn*19,y:-68+turn*2},
  offHand,offShoulder:shoulder,offElbow:{x:shoulder.x+dx/2+dy*bend,y:shoulder.y+dy/2-dx*bend},
  angle,turn,weight,trail:clamp((beat-.82)/.17)*clamp((1.2-beat)/.2)
 };
}
