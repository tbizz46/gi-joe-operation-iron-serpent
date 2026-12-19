// Objective art is drawn at the item's floor contact. Only the metallic
// glint and the beacon lights pulse, never the object or its shadow.
const gold='#ffd474',ink='#211911';
function plate(c,x,y,w,h,fill,r=2){
 c.beginPath();c.roundRect(x,y,w,h,r);
 c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=1.8;c.stroke();
}
function metal(c,y,h,light,dark){
 const g=c.createLinearGradient(0,y,0,y+h);
 g.addColorStop(0,light);g.addColorStop(.12,'#fff3ca');g.addColorStop(.25,light);g.addColorStop(1,dark);
 return g;
}
function caseBody(c,radio){
 const w=radio?44:66,h=radio?39:34;
 const olive=metal(c,-h,h,'#9eab75','#303627');
 plate(c,-w/2,-h,w,h,olive,4);
 plate(c,-w/2-1,-h,w+2,10,olive);
 for(const side of [-1,1]){
  const x=side*(w/2-8);
  plate(c,x-3,-h,6,h,'#474638');
  plate(c,x-4,-h+6,8,10,gold);
 }
 if(radio){
  plate(c,-18,-72,4,35,'#6b7169');
  plate(c,-19,-74,6,6,gold);
  plate(c,-10,-24,20,10,'#202421');
  c.fillStyle=gold;c.fillRect(-7,-21,12,3);
  for(let i=0;i<3;i++)c.fillRect(-7,-12+3*i,14,1);
 }else{
  c.fillStyle=gold;c.font='bold 19px sans-serif';c.textAlign='center';c.fillText('★',0,-5);
 }
}
function papers(c){
 c.save();c.transform(1,-.07,-.19,1,0,0);
 plate(c,-30,-32,58,31,'#ad7732');
 plate(c,-25,-41,43,36,'#f5e8bb');
 c.fillStyle='#504334';
 for(let i=0;i<3;i++)c.fillRect(-19,-37+i*4,26-i*4,1.5);
 plate(c,-29,-24,60,24,metal(c,-24,24,'#ffda80','#b4752e'));
 c.fillStyle='#973522';c.font='bold 11px sans-serif';c.textAlign='center';c.fillText('INTEL',1,-8);
 c.restore();
}
function vaultKeys(c){
 // A pair of brass keys on a split ring.
 const brass=metal(c,-12,24,'#ffdd76','#ac5617');
 for(const angle of [-.08,.53]){
  c.save();c.translate(-17,-24);c.rotate(angle);
  plate(c,6,-4,43,8,brass);
  plate(c,37,2,11,9,brass,1);
  plate(c,28,2,5,6,brass,1);
  plate(c,-12,-12,24,24,brass,12);
  plate(c,-5,-5,10,10,'#34271b',5);
  c.restore();
 }
 c.beginPath();c.arc(-26,-32,12,.72,Math.PI*2-.16);
 c.strokeStyle=ink;c.lineWidth=5;c.stroke();c.strokeStyle='#f5efcd';c.lineWidth=2.5;c.stroke();
}
function spores(c){
 for(const [x,y,r] of [[0,-27,16],[-15,-13,13],[14,-12,12],[0,-9,10]]){
  const g=c.createRadialGradient(x-4,y-5,1,x,y,r);
  g.addColorStop(0,'#fff6a4');g.addColorStop(.44,'#ffaf43');g.addColorStop(1,'#782443');
  plate(c,x-r,y-r,2*r,2*r,g,r);
 }
}

export function drawObjective(c,stage,t){
 c.save();
 const pulse=.5+.5*Math.sin(t*3);
 const shadow=c.createRadialGradient(0,0,0,0,0,44);
 shadow.addColorStop(0,'#090600ef');shadow.addColorStop(.62,'#0c0707b5');shadow.addColorStop(1,'#0c070700');
 c.save();c.scale(1,.23);c.fillStyle=shadow;c.fillRect(-44,-44,88,88);c.restore();
 const glow=c.createRadialGradient(0,-15,0,0,-15,46);
 glow.addColorStop(0,'#ffd27091');glow.addColorStop(1,'#ffa31000');
 c.fillStyle=glow;c.fillRect(-46,-61,92,92);
 c.shadowColor='#ffbd47';c.shadowBlur=1.5+pulse*1.5;
 c.save();
 if(stage===10){c.transform(1.13,-.09,.12,.73,0,2);vaultKeys(c);}
 else if(stage===1||stage===6)papers(c);
 else if(stage===8)spores(c);
 else caseBody(c,stage!==5&&stage!==7);
 c.restore();
 const radio=[2,3,4,9].includes(stage);
 c.translate(radio?-16:16,radio?-71:stage===10?-19:-34);
 c.fillStyle='#fff9c1';c.globalAlpha*=pulse;
 c.fillRect(-1,-7,2,14);c.fillRect(-7,-1,14,2);
 c.restore();
}
