// Shaded game props: a revolving grenade launcher and a separate launch tube.
export function drawLauncher(c,key='launcher'){
 c.save();c.lineJoin='round';c.strokeStyle='#111a16';c.lineWidth=2;
 const panel=(x,y,w,h,top='#738366',bottom='#25372b')=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(.4,'#45583b');g.addColorStop(1,bottom);c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,3);c.fill();c.stroke();c.save();c.clip();c.lineWidth=.4;for(let i=0;i<12;i++){const px=x+((i*17)%Math.max(1,w)),py=y+((i*7)%Math.max(1,h));c.strokeStyle=i%3?'#c3c9b322':'#07180f66';c.beginPath();c.moveTo(px,py);c.lineTo(px+2,py-.8);c.stroke();}c.restore();};
 if(key==='grenade'){
  panel(-27,-8,31,12,'#778071','#252f2b');panel(-31,-6,7,22);panel(-5,2,10,23,'#36463a','#121c17');panel(56,-1,10,23);
  panel(6,-8,48,19);c.fillStyle='#1b2720';c.beginPath();c.ellipse(34,6,21,20,0,0,Math.PI*2);c.fill();c.stroke();
  for(let i=0;i<6;i++){const a=i*Math.PI/3;c.fillStyle=i<3?'#738061':'#354331';c.beginPath();c.ellipse(34+Math.cos(a)*13,6+Math.sin(a)*13,5,5,0,0,Math.PI*2);c.fill();c.stroke();}
  panel(50,-10,38,17);c.fillStyle='#111b16';c.beginPath();c.ellipse(88,-1.5,5,8,0,0,Math.PI*2);c.fill();c.strokeStyle='#89917b';c.stroke();
  panel(17,-17,35,6,'#656b63','#171f1b');panel(27,-25,16,9,'#7b8576','#202b22');
 }else{
  panel(-31,-13,132,26);panel(-35,-16,12,32,'#abb39b','#3d4c36');panel(87,-16,17,32,'#9aa88b','#35432e');
  for(const x of [-13,67])panel(x,-14,6,28,'#8d987f','#33412d');
  panel(4,10,10,21,'#424d3c','#15251c');panel(48,10,12,17);panel(12,-22,34,7);panel(22,-30,18,10,'#6e7c66','#18291d');
  c.fillStyle='#0a130f';c.beginPath();c.ellipse(104,0,5,13,0,0,Math.PI*2);c.fill();c.strokeStyle='#a8b294';c.stroke();
  c.fillStyle='#c7b65d';c.fillRect(25,-7,18,3);c.fillStyle='#9ba58e';for(const x of [-18,61,79])c.fillRect(x,-8,2,2);
 }
 // Trigger guard is curved and leaves a visible gap around the trigger hand.
 c.strokeStyle='#64705d';c.lineWidth=1.5;c.beginPath();c.ellipse(key==='grenade'?10:25,13,6,5,0,0,Math.PI*2);c.stroke();c.restore();
}
export function launcherSprite(key){const c=document.createElement('canvas');c.width=155;c.height=75;const g=c.getContext('2d');g.translate(40,35);drawLauncher(g,key);return c;}
