import {inkFrame} from './ink.js';
import {assetURL} from './asset-url.js';
import {figureCells} from './sprite-cells.js';
import {registerRunFrames} from './run-atlas.js';

// A single sheet keeps the instructor's hat, uniform and build consistent
// between the roster, field and vehicle seats.
const art = new Image();
art.src = assetURL('instructor.webp');
export const instructor = {};
export const instructorReady = art.decode().then(() => {
 const cells=figureCells(art,4,4,true).map(inkFrame);
 registerRunFrames(34,cells.slice(0,4));
 Object.assign(instructor,{
  special:cells.slice(4,8),fight:cells.slice(8,12),
  idle:cells[12],duck:cells[13],driver:cells[14],rider:cells[15]
 });
 return instructor;
});

export function drawInstructorAction(c,x,y,height,dir,a){
 const attack=a.melee;
 if(!attack&&!a.duck&&!a.rollTime)return false;
 c.save();c.translate(x,y);c.scale(dir,1);
 let im=instructor.duck,scale=.68,anchor=.45;
 if(attack){
  const p=Math.min(.999,attack.time/attack.duration);
  const n=(attack.kind==='kick'?[0,3,3,0]:[0,1,2,1])[Math.floor(p*4)];
  im=instructor.fight[n];scale=1;anchor=[.45,.36,.31,.31][n];
  c.translate(Math.sin(p*Math.PI)*height*.08,0);
 }else if(a.rollTime){
  c.translate(0,-height*.33);
  c.rotate((1-a.rollTime/.55)*Math.PI*2);
  c.translate(0,height*.33);
 }
 const h=height*scale,w=h*im.width/im.height;
 c.drawImage(im,-w*anchor,-h,w,h);c.restore();return true;
}
