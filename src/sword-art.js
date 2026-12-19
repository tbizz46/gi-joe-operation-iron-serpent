// Belt-relative landmarks on the guard and extended arm paintings.
// Chest half-width, sleeve start (x, y), knuckles (x, y), sleeve radius.
const landmarks={
 0:[35,46,-59,138,-67,15], 1:[27,34,-66,124,-70,11],
 2:[31,41,-64,135,-67,14], 6:[36,38,-66,132,-69,16],
 7:[33,43,-61,118,-68,15], 8:[26,36,-64,127,-72,11],
 9:[34,43,-70,131,-78,15],10:[33,39,-65,126,-74,14],
 11:[33,46,-58,141,-68,15],12:[34,44,-60,140,-65,16],
 13:[35,49,-54,137,-64,15],14:[27,38,-59,135,-67,11],
 34:[33,38,-71,112,-72,14],dojo:[34,42,-68,120,-76,13]
};
const cache=new WeakMap();
function layer(x,y,w,h,paint){
 const canvas=document.createElement('canvas');
 canvas.width=w*2;canvas.height=h*2;
 const c=canvas.getContext('2d');
 c.scale(2,2);c.translate(-x,-y);paint(c);
 return {image:canvas,x,y,w,h};
}
function source(c,{image,x,y,scale}){
 c.drawImage(image,-x*scale,-y*scale,image.width*scale,image.height*scale);
}
function stamp(c,{image,x,y,w,h}){
 c.drawImage(image,x,y,w,h);
}
export function swordArt(id,guard,arm){
 if(cache.has(guard))return cache.get(guard);
 const [r,x,y,u,v,thick]=landmarks[id];
 const torso=layer(-100,-128,175,145,c=>{
  c.beginPath();c.moveTo(-89,-128);c.lineTo(68,-128);
  c.lineTo(68,-98);c.lineTo(r+5,-91);c.lineTo(r,-79);c.lineTo(r+2,-55);
  c.lineTo(r-5,-24);c.lineTo(r+4,5);c.quadraticCurveTo(0,21,-r-4,5);
  c.lineTo(-r,-27);c.lineTo(-r,-73);c.lineTo(-89,-75);c.closePath();c.clip();
  source(c,guard);
  // A diagonal baldric covers the old folded glove between the two sleeves.
  c.lineCap='butt';c.beginPath();c.moveTo(-r+5,-10);
  c.quadraticCurveTo(0,-26,r-8,-74);
  for(const [width,color] of [[15,'#100f19'],[12,'#5d4a40'],[9,'#2e2529']]){
   c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  c.save();c.translate(6,-47);c.rotate(.68);
  c.strokeStyle='#b5955f';c.lineWidth=2;c.strokeRect(-7,-4,14,9);c.restore();
 });
 // Reuse the character's own sleeve, bracer and glove for both arms.
 // Each section overlaps its neighbour by the radius of the joint.
 const length=Math.hypot(u-x,v-y),wrist=length-16,mid=wrist*.49;
 function section(start,end,radius){
  const width=end-start;
  return layer(-radius,-19,Math.ceil(width+2*radius),38,c=>{
   c.beginPath();c.roundRect(-radius,-radius,width+radius*2,2*radius,radius);c.clip();
   c.translate(-start,0);c.rotate(-Math.atan2(v-y,u-x));c.translate(-x,-y);
   source(c,arm);
  });
 }
 const art={torso,upper:section(0,mid,thick),lower:section(mid,wrist,Math.min(thick,13)),
  glove:section(length,length+1,11),mid,fore:wrist-mid};
 cache.set(guard,art);
 return art;
}
function limb(c,part,span,a,b){
 c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
 const length=Math.hypot(b.x-a.x,b.y-a.y);
 // Keep a round elbow even when the arm is pointing at the viewer.
 c.scale(Math.max(.65,length/span),1);
 stamp(c,part);c.restore();
}
function forearm(c,art,elbow,hand){
 const dx=hand.x-elbow.x,dy=hand.y-elbow.y;
 const inset=8/Math.hypot(dx,dy);
 limb(c,art.lower,art.fore,elbow,{x:hand.x-dx*inset,y:hand.y-dy*inset});
}
function grip(c,art,hand,angle){
 c.save();c.translate(hand.x,hand.y);c.rotate(angle);
 stamp(c,art.glove);c.restore();
}
function hilt(c){
 c.fillStyle='#0c101c';c.fillRect(-37,-5,50,10);
 c.fillStyle='#af7c37';c.fillRect(-38,-5,4,10);c.fillRect(8,-6,11,12);
 for(let i=-31;i<9;i+=6){
  c.beginPath();c.moveTo(i-2,0);c.lineTo(i,-3);c.lineTo(i+2,0);c.lineTo(i,3);c.fill();
 }
 c.fillStyle='#ffda83';c.fillRect(-38,-5,4,3);
 c.beginPath();c.ellipse(12,0,3.5,13,0,0,Math.PI*2);
 c.strokeStyle='#100e18';c.lineWidth=3;c.stroke();c.fill();
 c.fillStyle='#9e6026';c.fillRect(11,0,3,11);
}
function katana(c,{hand,angle,trail}){
 c.save();c.translate(hand.x,hand.y);c.rotate(angle);
 if(trail){
  c.save();c.globalAlpha*=trail;
  const wake=c.createLinearGradient(106,-10,106,-99);
  wake.addColorStop(0,'#ecfbff99');wake.addColorStop(1,'#bde5ff00');
  c.fillStyle=wake;
  c.beginPath();c.moveTo(48,-2);c.lineTo(140,-10);
  c.quadraticCurveTo(127,-96,30,-145);c.quadraticCurveTo(100,-76,48,-2);c.fill();
  c.lineWidth=1.8;c.strokeStyle='#f2fbffb0';c.beginPath();c.moveTo(133,-16);
  c.quadraticCurveTo(126,-68,68,-116);c.stroke();c.restore();
 }
 const steel=c.createLinearGradient(22,0,137,-10);
 for(const [k,v] of [[0,'#75879c'],[.4,'#d6e2ea'],[.64,'#849ab1'],[.82,'#f7faff'],[1,'#acbccf']])steel.addColorStop(k,v);
 c.beginPath();c.moveTo(15,-4);c.quadraticCurveTo(94,-2,140,-11);
 c.quadraticCurveTo(132,5,15,5);c.closePath();
 c.lineJoin='round';c.strokeStyle='#111724';c.lineWidth=3;c.stroke();
 c.fillStyle=steel;c.fill();
 c.beginPath();c.moveTo(16,3);c.quadraticCurveTo(122,2,138,-10);
 c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
 hilt(c);c.restore();
}
export function paintSword(c,art,pose){
 const {offShoulder,offElbow,offHand,shoulder,elbow,hand,turn}=pose;
 c.save();c.translate(-25,-83);c.rotate(1.19+turn*.1);c.fillStyle='#201b25';c.fillRect(9,-5,50,10);hilt(c);c.restore();
 limb(c,art.upper,art.mid,offShoulder,offElbow);
 c.save();c.scale(1-.09*turn,1);stamp(c,art.torso);c.restore();
 forearm(c,art,offElbow,offHand);
 limb(c,art.upper,art.mid,shoulder,elbow);
 forearm(c,art,elbow,hand);
 katana(c,pose);
 grip(c,art,offHand,-.25);
 grip(c,art,hand,Math.atan2(hand.y-elbow.y,hand.x-elbow.x));
}
