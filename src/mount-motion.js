// Poses are measured in vehicle pixels, with the origin between the wheels.
// Time, belt x/y, torso pitch, far ankle x/y/pitch, near ankle x/y/pitch.
// Repeating boot positions hold a foot on a step while the hips rise.
const jeep=[
 [0,  -66,-82, .04, -29,-14,0,   -108,-14,0],
 [.14,-64,-73, .33, -26,-18,.2,  -108,-14,0],
 [.29,-57,-85, .26, -18,-76,0,   -104,-14,0],
 [.44,-47,-116,.38, -18,-76,0,   -101,-46,.85],
 [.59,-39,-133,.50,  12,-92,.21, -68,-86,.55],
 [.73,-34,-123,.24,  24,-86,.29, -16,-98,.12],
 [.86,-30,-102,.09,  26,-77,.35,  13,-78,.19],
 [1,  -30,-105,0,    26,-77,.35,  13,-78,.19]
];
const buggy=[
 [0,  -89,-82,.06, -52,-14,0,   -131,-14,0],
 [.16,-86,-79,.28, -34,-55,.1,  -131,-14,0],
 [.28,-79,-93,.27, -52,-78,0,   -125,-17,.42],
 [.43,-66,-131,.41,-52,-78,0,   -111,-65,.88],
 [.55,-55,-149,.57, -5,-127,.18,-81,-81,.44],
 [.67,-46,-147,.44, 18,-93,.35, -39,-126,.18],
 [.80,-42,-128,.24, 18,-86,.28,  5,-109,.19],
 [.92,-39,-109,.08, 18,-86,.28,  9,-87,.21],
 [1,  -39,-113,0,   18,-86,.28,  9,-87,.21]
];
const tank=[
 [0,  -166,-82,.05, -129,-14,0,  -208,-14,0],
 [.10,-161,-76,-.04, -109,-56,.32,-208,-14,0],
 [.19,-154,-94,-.18, -126,-76,0,  -199,-18,.56],
 [.30,-148,-146,.04,-126,-76,0,  -187,-80,.87],
 [.40,-137,-167,.22,-126,-76,0,  -167,-131,0],
 [.51,-127,-190,.49, -90,-160,.2,-167,-131,0],
 [.60,-115,-212,.73, -68,-195,0, -167,-142,.51],
 [.69,-97,-243,.91,  -68,-195,0, -139,-185,.76],
 [.77,-85,-237,.83,  -54,-165,.5,-104,-207,.26],
 [.86,-83,-210,.53,  -53,-139,.46,-77,-164,.58],
 [.96,-84,-159,.06,  -54,-95,.2, -92,-88,.19],
 [1,  -84,-164,0,    -54,-98,.2, -92,-93,.19]
];
const bike=[
 [0,  -74,-82,-.15, -38,-14,0,    -116,-14,0],
 [.13,-68,-77,-.15, -42,-14,0,    -101,-15,.22],
 [.26,-62,-90,-.05, -91,-33,.89,   -87,-15,.1],
 [.39,-59,-99, .06,-133,-81,1.23,  -79,-15,.13],
 [.52,-59,-107,.18,-135,-136,1.31, -75,-22,.37],
 [.63,-57,-110,.21,-105,-149,1.21, -72,-24,.48],
 [.73,-56,-105,.14, -49,-128,.78,  -72,-24,.46],
 [.82,-57,-97, .05, -23,-70,.45,   -71,-27,.33],
 [.93,-60,-87,-.04, -34,-56,.25,   -52,-54,.20],
 [1,  -60,-92, 0,   -34,-56,.25,   -51,-56,.20]
];
export const mounts={
 vamp:{keys:jeep,approach:.38,duration:1.32,far:.51,near:.79},
 awe:{keys:buggy,approach:1.31,duration:1.45,far:.56,near:.70},
 mobat:{keys:tank,approach:.91,duration:1.93,far:.71,near:.80},
 ram:{keys:bike,approach:1.35,duration:1.64,far:.68,near:Infinity}
};
export const clamp01=x=>Math.max(0,Math.min(1,x));
export function smooth(x){
 const t=clamp01(x);
 return t*t*(3-2*t);
}

// Monotone cubic interpolation: preserve planted feet and avoid a stop
// at every key on the sweeping arc over the motorcycle saddle.
function slope(a,b,c,i){
 const v=(b[i]-a[i])/(b[0]-a[0]),w=(c[i]-b[i])/(c[0]-b[0]);
 return v*w>0?2*v*w/(v+w):0;
}
function sample(keys,t){
 let j=1;
 while(j<keys.length-1&&t>keys[j][0])j++;
 const a=keys[j-1],b=keys[j],span=b[0]-a[0],u=clamp01((t-a[0])/span);
 return a.slice(1).map((value,k)=>{
  const i=k+1;
  const v=j>1?slope(keys[j-2],a,b,i):0;
  const w=j<keys.length-1?slope(a,b,keys[j+1],i):0;
  return value+(b[i]-value)*smooth(u)+span*u*(1-u)*((1-u)*v-u*w);
 });
}
function leg(hip,side,x,y,pitch){
 const start={x:hip.x+side*6,y:hip.y},ankle={x,y};
 const dx=x-start.x,dy=y-start.y,len=Math.hypot(dx,dy)||1;
 // Two equal links. A planted knee points forward while the trailing
 // knee folds underneath the rider as the boot swings behind the hip.
 const b=43**2-len**2/4;
 const bend=Math.sqrt(b>100?b:100*Math.exp((b-100)/100));
 const knee={x:start.x+dx/2+dy/len*bend,y:start.y+dy/2-dx/len*bend};
 return {start,knee,ankle,pitch};
}
export function mountPose(type,t){
 const {keys,far,near}=mounts[type];
 const [x,y,pitch,fx,fy,fp,nx,ny,np]=sample(keys,t);
 const hip={x,y};
 const outside=leg(hip,1,fx,fy,fp);
 // As the boot passes behind the hip the thigh points away from the
 // camera. Its projected length shortens, then opens out on the far side.
 if(type==='ram'&&t>.46&&t<.88){
  const sweep=smooth((t-.53)/.32);
  const weight=smooth((t-.46)/.08)*smooth((.88-t)/.06);
  outside.knee.x+=(-95+85*sweep-outside.knee.x)*weight;
  outside.knee.y+=(-116+18*sweep-outside.knee.y)*weight;
 }
 return {hip,pitch,far:outside,near:leg(hip,-1,nx,ny,np),
  farInside:t>=far,nearInside:t>=near,
  door:type==='vamp'?smooth(t/.23)*(1-smooth((t-.8)/.2)):0,
  seated:smooth((t-.90)/.1)};
}
