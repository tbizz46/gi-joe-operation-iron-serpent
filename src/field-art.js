import {projectPoint} from './depth.js';

export function cover(c,cast,t){
  c.save();
  const shade=c.createLinearGradient(0,0,1440,500);
  shade.addColorStop(0,'#07121b');shade.addColorStop(.38,'#07121be8');shade.addColorStop(1,'#17233144');
  c.fillStyle=shade;c.fillRect(0,0,1440,800);
  const sun=c.createRadialGradient(1080,320,50,1080,320,590);
  sun.addColorStop(0,'#ffd579');sun.addColorStop(.62,'#ed592958');sun.addColorStop(1,'#ca472000');
  c.fillStyle=sun;c.fillRect(420,0,1020,800);
  for(let i=0;i<38;i++){
    c.fillStyle='rgba(255,221,163,.18)';
    c.fillRect(620+(i*173+t*15)%820,800-(i*43+t*23)%800,2+i%3,2+i%3);
  }
  // Full resolution painted squad illustrations, with the leader in front.
  for(const [slot,x,y,h,flip] of [[2,1340,106,895,1],[1,820,177,855,-1],[0,1070,45,1110,-1]]){
    const im=cast[slot];if(!im?.naturalWidth)continue;
    const w=im.naturalWidth*h/im.naturalHeight;
    c.save();c.translate(x,y+Math.sin(t*1.2+slot)*3);c.scale(flip,1);
    c.shadowColor='#050d19bc';c.shadowBlur=24;c.shadowOffsetX=-12;
    c.drawImage(im,-w*.44,0,w,h);c.restore();
  }
  const veil=c.createLinearGradient(380,0,880,0);
  veil.addColorStop(0,'#06121df0');veil.addColorStop(1,'#06121d00');
  c.fillStyle=veil;c.fillRect(0,0,900,800);
  const fade=c.createLinearGradient(0,470,0,800);
  fade.addColorStop(0,'#050f1900');fade.addColorStop(1,'#050f19eb');
  c.fillStyle=fade;c.fillRect(0,470,1440,330);c.restore();
}

export function fieldMarker(c,s,p,t){
  if(p.progress>=1)return;
  const a=projectPoint(p.x,p.ground,p.ground,s.camera);
  if(a.x< -65||a.x>1505)return;
  c.save();c.translate(a.x,a.y);c.scale(a.scale,a.scale);
  if(s.stage===11){
    c.translate(0,-21+Math.sin(t*3)*3);c.rotate(Math.PI/4);
    c.fillStyle="#8c201c";c.strokeStyle="#ffdf90";c.lineWidth=3;
    c.fillRect(-14,-14,28,28);c.strokeRect(-14,-14,28,28);
    c.fillStyle="#ffc963";c.fillRect(-6,-6,12,12);c.restore();return;
  }
  c.strokeStyle='#74eaff';c.lineWidth=2;c.fillStyle='#153e5d8c';
  c.beginPath();c.ellipse(0,0,68,23,0,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle='#102231';c.fillRect(-21,-32,42,29);c.strokeRect(-21,-32,42,29);
  c.fillStyle='#75eaff';c.fillRect(-16,-26,32,4);c.fillRect(-4,-18,8,11);
  c.translate(0,-58+Math.sin(t*3)*4);
  c.beginPath();c.moveTo(0,-13);c.lineTo(13,0);c.lineTo(0,13);c.lineTo(-13,0);c.closePath();c.fill();
  if(p.progress){c.lineWidth=5;c.beginPath();c.arc(0,0,21,-Math.PI/2,p.progress*2*Math.PI-Math.PI/2);c.stroke();}
  c.restore();
}

export function radar(c,s){
  const left=555,w=330;
  c.save();c.translate(left,106);c.fillStyle='#071421b8';c.fillRect(0,0,w,31);
  const dot=(a,color,size)=>{
    const x=6+Math.max(0,Math.min(1,a.x/s.worldWidth))*(w-12);
    const y=5+(a.ground-500)/245*21;
    c.fillStyle=color;c.fillRect(x-size/2,y-size/2,size,size);
  };
  c.strokeStyle='#ffffff55';c.strokeRect(6+s.camera/s.worldWidth*(w-12),1,1440/s.worldWidth*(w-12),29);
  for(const e of s.enemies)if(!e.smokeTime&&!e.reserve&&e.hp>0)dot(e,e.boss?'#ffcf6d':'#ff664f',e.boss?8:5);
  for(const p of s.op.points)if(p.progress<1)dot(p,'#65eaff',7);
  for(const a of s.squad)if(a.hp>0)dot(a,'#97c8a0',5);
  dot(s,'white',8);c.restore();
}