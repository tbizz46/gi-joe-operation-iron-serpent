import {assetURL} from './asset-url.js';
import {projectGround} from './depth.js';
import {wheels} from './vehicle-wheels.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const hulls=new Map();
let atlas;
export async function loadCombustion(){
 const im=new Image();im.src=assetURL('combustion.webp');
 await im.decode();atlas=im;
}
export const hasCombustion=()=>!!atlas;

function surface(w,h){
 const tile=document.createElement('canvas');
 tile.width=Math.ceil(w);tile.height=Math.ceil(h);
 return tile.getContext('2d');
}

// Crop the vehicle's own paintwork. Keep cabins, operators and passengers
// out of the flying parts. Coordinates are fractions of the source sprite.
const fittings={
 hiss:[[.64,.123,.52,.12],[.22,.44,.25,.2],[.67,.83,.22,.22]],
 stinger:[[.29,.11,.39,.18],[.72,.57,.27,.15]],
 vamp:[[.28,.12,.33,.17],[.77,.58,.27,.14]],
 mobat:[[.48,.33,.36,.18],[.81,.49,.34,.09]],
 asp:[[.68,.24,.42,.22],[.37,.57,.27,.15]],
 rattler:[[.67,.28,.22,.35],[.59,.41,.17,.32],[.77,.76,.33,.27],[.23,.31,.25,.25]],
 tomahawk:[[.61,.13,.44,.09],[.18,.54,.22,.24],[.54,.78,.31,.14]],
 chariot:[[.82,.54,.23,.28],[.2,.72,.2,.21],[.52,.85,.34,.13]],
 glider:[[.32,.42,.28,.17],[.61,.29,.32,.18],[.78,.38,.23,.16]]
};
export function registerHull(type,image){
 hulls.set(type,{image});
}
function salvage(type){
 const data=hulls.get(type);
 if(!data||data.parts)return data;
 const {image}=data;
 const w=420,h=Math.ceil(w*image.height/image.width);
 const wheel=wheels[type]?.[0];
 const parts=[];
 for(let i=0;i<8;i++){
  const tire=wheel&&i===0;
  const pos=fittings[type]?.[i-(wheel?1:0)];
  const [u,v,width,height]=tire?[wheel[0],wheel[1],wheel[2]*3.16,wheel[2]*3.16*w/h]:
   pos??[.25+(i*17%51)*.01,type==='glider'?.35:type==='chariot'?.84:.62,.12+i%3*.03,.15];
  const pw=Math.round(width*w),ph=Math.round(height*h);
  const c=surface(pw,ph);
  c.translate(pw/2,ph/2);c.beginPath();
  if(tire)c.arc(0,0,pw*.49,0,Math.PI*2);
  else for(let j=0;j<12;j++){
   const a=j*Math.PI/6,r=j%2?.38:.53;
   c.lineTo(pw*r*Math.cos(a),ph*r*Math.sin(a));
  }
  c.closePath();c.clip();c.drawImage(image,-u*w,-v*h,w,h);
  c.globalCompositeOperation='source-atop';c.strokeStyle='#ffc891';c.lineWidth=2;c.stroke();
  parts.push(c.canvas);
 }
 // Shear off the turret and roof along a jagged seam. Scorch the
 // remaining chassis once and cut a socket where the loose tire came off.
 const c=surface(w,h);
 c.beginPath();c.moveTo(0,h);
 const cut=type==='chariot'?.73:type==='glider'?.1:.43;
 for(let j=0;j<=28;j++)c.lineTo(j*w/28,h*(cut+.11*Math.sin(2.71*j)**2+.13*Math.sin(j*.33)**2));
 c.lineTo(w,h);c.closePath();c.clip();
 c.filter='brightness(.59) saturate(.52)';c.drawImage(image,0,0,w,h);c.filter='none';
 if(type==='glider')c.clearRect(0,h*.53,w,h);
 if(wheel){
  c.globalCompositeOperation='destination-out';c.beginPath();
  c.arc(wheel[0]*w,wheel[1]*h,wheel[2]*w*1.38,0,Math.PI*2);c.fill();
 }
 c.globalCompositeOperation='source-atop';
 const ember=c.createLinearGradient(0,h*.4,0,h);
 ember.addColorStop(0,'#ff7835');ember.addColorStop(.33,'#96371085');ember.addColorStop(.65,'#140e0d60');ember.addColorStop(1,'#08080b99');
 c.fillStyle=ember;c.fillRect(0,0,w,h);
 data.parts=parts;data.base=c.canvas;
 return data;
}

function puff(c,id,x,y,width,height,alpha,angle=0,flip=1){
 if(!atlas||alpha<.01)return;
 const cell=atlas.width/4;
 c.save();c.globalAlpha*=clamp(alpha);c.translate(x,y);c.rotate(angle);c.scale(flip,1);
 c.drawImage(atlas,id%4*cell+1,Math.floor(id/4)*cell+1,cell-2,cell-2,-width/2,-height/2,width,height);
 c.restore();
}
function light(c,x,y,w,h,alpha,shadow=false){
 if(alpha<.01)return;
 c.save();c.globalAlpha*=clamp(alpha);c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 if(shadow){g.addColorStop(0,'#090606');g.addColorStop(.6,'#090607ae');g.addColorStop(1,'#00000000');}
 else{
  c.globalCompositeOperation='lighter';
  g.addColorStop(0,'#ffdc74');g.addColorStop(.35,'#fb630c98');g.addColorStop(1,'#cc320000');
 }
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}

function fireball(c,t,size,seed){
 if(t<0||t>1.45)return;
 const r=size*(1-Math.exp(-(t+.025)*14));
 light(c,0,-18*t,r*1.23,r,.85-t*1.4);
 for(let i=0;i<5;i++){
  const a=(i*1.57+seed),u=t-i*.03;
  if(u<0)continue;
  const d=r*(i===0?1.48:.81+.22*Math.sin(a));
  const x=i?Math.cos(a)*r*.4:0,y=(i?Math.sin(a)*r*.25:0)-u*62;
  const roll=.25*Math.sin(a)+u*.55;
  puff(c,8+(i+seed)%4,x,y-u*36,d*1.2,d*1.18,clamp(u*4)*clamp((1.24-u)*1.2),roll);
  const fade=clamp((.62-u)*2.8);
  const phase=Math.min(3,u*8),id=Math.floor(phase);
  puff(c,id,x,y,d,d,fade,roll,i%2?1:-1);
  if(id<3)puff(c,id+1,x,y,d,d,fade*(phase-id),roll,i%2?1:-1);
 }
 light(c,0,0,r*1.55,r*1.1,1-t*5);
}

function drawBurst(c,b,camera){
 const t=b.age;
 if(t>1.45)return;
 const x=b.x-camera,y=projectGround(b.ground)+b.y-b.ground;
 c.save();c.translate(x,y);
 fireball(c,t,(b.hull?134:94)*b.scale,b.seed);
 c.globalCompositeOperation='lighter';
 for(const p of b.sparks){
  if(t>p.life)continue;
  const u=Math.max(0,t-.026),py=p.vy*t+325*t*t;
  if(py>b.ground-b.y)continue;
  c.globalAlpha=clamp((p.life-t)*5);
  c.lineWidth=1.8;c.strokeStyle='#ff9939';c.beginPath();
  c.moveTo(p.vx*u,p.vy*u+325*u*u);c.lineTo(p.vx*t,py);c.stroke();
  c.fillStyle='#fff9ba';c.fillRect(p.vx*t,py,2.8,2.8);
 }
 c.restore();
}

function burn(c,t,seed,w){
 const power=clamp((5.4-t)*.65),opacity=c.globalAlpha;
 // Successive puffs expand and drift with the wind as the soot cools.
 for(let i=0;i<14;i++){
  const start=i*.167;
  if(t<start)continue;
  const age=(t-start)%2.34;
  if(t-age>5.35)continue;
  const n=i*37+seed;
  const x=age*48+Math.sin(n+age)*(.09*w+age*14);
  const y=-w*.24-age*112;
  const d=w*.29+age*81;
  const opacity=clamp(age*5)*clamp((2.33-age)*.9);
  puff(c,8+n%4,x,y,d,d,opacity*.68,age*.36);
  puff(c,12+n%4,x,y,d,d,opacity*clamp(age-.4)*.56,-age*.3);
 }
 if(!power)return;
 const flicker=.88+.09*Math.sin(24*t)+.03*Math.cos(39*t);
 light(c,0,-w*.18,w*.62,w*.42,power*flicker*.67);
 for(let i=0;i<5;i++){
  const n=seed+i*17,x=(i-2)*w*.145;
  const h=w*(.62-.11*Math.abs(i-2))*(.89+.15*Math.sin(t*11+n)+.09*Math.sin(t*23+n))*power;
  const phase=t*10+n,id=Math.floor(phase);
  const bottom=-w*(.06+.045*Math.sin(n));
  const tilt=.11*Math.sin(t*8+n);
  puff(c,4+id%4,x,bottom-h*.5,h*.87,h,.95,tilt);
  puff(c,4+(id+1)%4,x,bottom-h*.5,h*.87,h,phase-id,tilt);
 }
 for(let i=0;i<24;i++){
  const a=(t*1.05+i*.37)%1;
  c.fillStyle=i%2?'#ff9e38':'#ffe095';c.globalAlpha=opacity*power*(1-a);
  c.fillRect(w*(.33*Math.sin(i*4.9)+.14*a)+Math.sin(a*7+i)*10,-w*(.23+.7*a),2,4);
 }
}
function drawWreck(c,b,data,camera,cast){
 const h=b.hull,w=h.width,t=b.age;
 const x=h.x-camera,y=projectGround(b.ground),fade=clamp((b.life-t)*.88);
 c.save();c.globalAlpha=fade;
 light(c,x,y,w*.61,w*.079,fade*clamp(1-h.alt/300),true);
 light(c,x,y,w*.88,w*.22,clamp(4.7-t)*.45*clamp(1-h.alt/200));
 // Let a fighter crossing just behind the smoke remain visible.
 for(const {entity:a} of cast){
  if(a.death||a.hidden||a.ground>=b.ground||b.ground-a.ground>200)continue;
  c.globalAlpha=Math.min(c.globalAlpha,fade*(.35+.65*clamp((Math.abs(a.x-h.x)-30)/(w*.58))));
 }
 c.translate(x,y-h.alt);
 const fireWidth=Math.min(w,323);
 burn(c,t,b.seed,fireWidth);
 c.save();c.scale(h.dir,1);
 c.rotate(h.alt>0?t*.46:.057);
 const height=w*data.base.height/data.base.width;
 c.drawImage(data.base,-w*.5,h.type==='glider'?-.54*height:-height,w,height);c.restore();
 const fuel=clamp((5-t)*.7);
 if(fuel){
  light(c,0,-fireWidth*.17,fireWidth*.45,fireWidth*.22,.55*fuel);
  for(let i=0;i<3;i++){
   const d=fireWidth*(.21+.06*Math.sin(9*t+7*i))*fuel;
   puff(c,4+(i+Math.floor(t*12))%4,(i-1)*fireWidth*.21,-d*.49-fireWidth*.04,d*.83,d,.86);
  }
 }
 if(h.landed)fireball(c,t-h.landed,116,b.seed);
 c.restore();
}

function drawPart(c,p,b,data,camera){
 const im=data.parts[p.index],r=p.size*b.hull.width/data.base.width;
 const w=im.width*r,h=im.height*r,x=p.x-camera,ground=projectGround(p.ground);
 const y=ground-p.alt-(p.tire?w/2:Math.min(w,h)*.31);
 c.save();c.globalAlpha=clamp((b.life-b.age)*.9);
 if(p.alt<115)light(c,x,ground,w*.68,6,.7*(1-p.alt/115),true);
 if(p.alt>8&&p.index<3&&b.age<1.15){
  light(c,x,y,w*.99,w*.63,.56);
  puff(c,4+p.index,x-p.vx*.026,y+4,w*.65,w*.51,.85,p.angle);
 }
 c.translate(x,y);c.rotate(p.angle);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
}

export function addDestruction(c,layers,blasts,camera=0,cast=[]){
 for(const b of blasts||[]){
  if(b.hull){
   const data=salvage(b.hull.type);
   if(data){
    if(Math.abs(b.hull.x-camera-720)<1160)layers.push({lane:b.ground,order:.5,draw:()=>drawWreck(c,b,data,camera,cast)});
    for(const p of b.parts)if(Math.abs(p.x-camera-720)<820){
     layers.push({lane:p.ground,order:2.1,draw:()=>drawPart(c,p,b,data,camera)});
    }
   }
  }
  if(b.age<1.45&&Math.abs(b.x-camera-720)<1150)layers.push({lane:b.ground,order:5,draw:()=>drawBurst(c,b,camera)});
 }
}
