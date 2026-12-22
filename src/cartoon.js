import atlas from './cartoon-frames.json' with {type:'json'};
import {assetURL} from './asset-url.js';
import {projectPoint,projectGround} from './depth.js';
import {ROLL_DURATION} from './movement.js';
import {bladeAttack,bladeGuard,DOJO} from './ninja.js';
import {recordFlip} from './action-atlas.js';
import {recordStride} from './run-atlas.js';

const {field,fight,blade,extras}=atlas;
const sheets=new Map();
const names=new Set(Object.values(atlas).flatMap(rows=>Object.values(rows).map(row=>row[0])));
function crop(row,index,fraction=1){
 const [l,t,w,h]=row[index+1];
 const out=document.createElement('canvas');
 out.width=w;out.height=Math.round(h*fraction);
 out.getContext('2d',{willReadFrequently:true}).drawImage(sheets.get(row[0]),l,t,w,out.height,0,0,w,out.height);
 return Object.assign(out,{naturalWidth:w,naturalHeight:out.height,complete:true});
}
export const cartoonReady=Promise.all([...names].map(async name=>{
 const im=new Image();
 im.src=assetURL('cartoon/'+name+'.webp');
 await im.decode();
 sheets.set(name,im);
})).then(()=>Object.fromEntries(Object.entries(field).map(([id,row])=>['a'+id,crop(row,0)])));

export function crewPose(sprite,rider){
 return crop(field[sprite],rider?2:0,rider?1:.61);
}

// Source anchors are absolute sheet coordinates. All poses share the
// same baseline and standing height even with raised feet or a long blade.
function cel(c,name,[l,t,w,h,cx,feet,upright],height){
 const scale=height/upright;
 c.drawImage(sheets.get(name),l,t,w,h,(l-cx)*scale,(t-feet)*scale,w*scale,h*scale);
}
function paint(c,row,i,height){
 cel(c,row[0],row[i+1],height);
 if((i===2&&row[0].startsWith('sword')||i===6&&row===field[20])&&row[9])cel(c,row[0],row[9],height);
 // Tips, crowns and heels overlap adjacent columns of the dojo sheet.
 const jinx=row===extras.JinxBlade;
 if(jinx||row===extras.GuardBlade){
  if(i===2){
   cel(c,'Gym',jinx?[900,400,93,47,707,638,310]:[900,721,70,45,687,946,296],height);
   cel(c,'Gym',jinx?[677,339,122,35,707,638,310]:[664,684,120,11,687,946,296],height);
  }
  if(i===3)cel(c,'Gym',jinx?[906,474,88,168,1044,638,310]:[909,795,66,151,1042,942,296],height);
 }
}
const swordFrame=t=>t<.09?0:t<.33?1:t<.59?2:t<.83?3:0;
function select(id,a,stage,phase){
 const dojo=stage===DOJO,low=a.duck||a.rollTime||a.death,air=a.ground-a.y>1;
 const run=a.run>.03,shot=a.muzzleTime>0||a.braceTime>.235;
 const special=a.specialTime>0,move=a.melee;
 const t=move?move.time/move.duration:special?1-a.specialTime/1.2:0;
 const kind=move?.kind||(special?({snake:'sword',quickkick:'kick',reddog:'punch'})[a.hero]:null);
 const hit=t>.18&&t<.76,step=Math.floor(phase*4)%2;
 if(id===36&&special)return [extras.Toss,t<.16?0:t<.33?1:t<.417?2:3];
 if(dojo&&(id===14||id===31)){
  const hands=id===14?extras.JinxHands:extras.GuardMove;
  const weapon=id===14?extras.JinxBlade:extras.GuardBlade;
  if(low)return [hands,3];
  if(kind==='sword')return [weapon,swordFrame(t)];
  if(kind)return [hands,hit?kind==='kick'?2:1:0];
  if(run||air)return [hands,id===14?0:air?1:step];
  return [weapon,0];
 }
 if(blade[id]&&(dojo||bladeGuard(a)||bladeAttack(a)||kind==='sword')&&!low&&!air){
  if(kind==='sword')return [blade[id],swordFrame(t)];
  if(kind==='star')return [blade[id],hit?4:0];
  if(kind==='kick')return [blade[id],hit?7:0];
  if(!kind)return [blade[id],run?5+step:0];
 }
 if(fight[id]&&(dojo||low||kind))return [fight[id],low?3:hit?kind==='kick'?2:1:0];
 if(dojo)return null;
 const row=id===5&&stage===6?extras.WinterTrooper:field[id];
 if(!row)return null;
 if(id>=20&&id<=22){
  const pose=a.death?a.death.time<.13?6:a.death.time<.32?10:7:a.hitTime>0?6:
   move?t<.32?4:t<.78?5:0:shot||a.rush?5:run?[1,8,2,3,8,9][Math.floor(phase*6)]:0;
  return pose>=8?[extras.stride,(id-20)*3+pose-8]:[row,pose];
 }
 if(row.length===9){
  if(kind||special||a.climb>0)return null;
  return [row,low?6:air?7:shot?5:run?1+Math.floor(phase*4):0];
 }
 return [row,shot||special||hit?3:air?2:run?1+step:0];
}

export function drawCartoon(c,id,x,y,height,dir,a,stage,time){
 const phase=((a.motion?.phase??time*1.9)%1+1)%1;
 const pose=select(id,a,stage,phase);
 if(!pose)return false;
 const [row,index]=pose;
 const royal=id>=20&&id<=22;
 if(royal)height=178;
 else height*=({37:1.09,38:.89,23:1.18})[id]||1;
 const d=a.death;
 c.save();
 if(d)c.globalAlpha*=d.opacity;
 c.fillStyle='#06102777';c.beginPath();c.ellipse(x,projectGround(a.ground),height*.38,9,0,0,Math.PI*2);c.fill();
 if(a.muzzleTime>0)x-=dir*4;
 if(a.melee)x+=dir*14*Math.sin(Math.PI*a.melee.time/a.melee.duration);
 if(a.run>.03&&!d){
  y-=Math.abs(Math.sin(phase*2*Math.PI))*5;
  recordStride(id,phase);
 }
 if(a.hitTime>.26)c.filter='brightness(1.9) saturate(.5)';
 c.translate(x,y);
 if(d&&!royal){
  c.translate(0,-height*.15*d.fall);c.rotate(d.angle);
 }else if(a.flipTime>0||a.rollTime>0){
  const flip=a.flipTime>0;
  const t=1-(flip?a.flipTime/(a.flipDuration||.8):a.rollTime/ROLL_DURATION);
  if(flip)recordFlip(id,t);
  const pivot=height*(flip?.44:.31);
  c.translate(0,-pivot);c.rotate(t*Math.PI*2*(flip?a.flipDir||dir:dir));c.translate(0,pivot);
 }else if(a.hitTime>0&&!royal)c.rotate((a.hitDirection||-dir)*a.hitTime*.34);
 c.scale(dir,1);
 paint(c,row,index,height);
 c.restore();
 return true;
}
export function drawCartoonShot(c,b,camera){
 if(b.weapon!=='order'&&b.weapon!=='toss')return false;
 const {x,y}=projectPoint(b.x,b.y,b.lane,camera);
 c.save();c.translate(x,y);c.scale(Math.sign(b.vx),1);
 if(b.weapon==='order'){
  c.translate(0,42);
  paint(c,extras.Order,b.life>1.5?3:1+Math.floor(b.life*11)%2,89);
 }else c.drawImage(sheets.get('RescueFight'),787,942,155,70,-56,-25,112,50);
 c.restore();return true;
}

export function drawRaidVehicle(c,a,x,y,stage,time){
 if(!a.chariot&&!(a.vehicleType==='ferret'&&[4,6,9].includes(stage)))return false;
 const i=a.chariot?3:stage===4?1:2;
 c.save();c.translate(x,y-(a.chariot?a.hover||75:0)+Math.sin(time*18)*1.6);c.scale(a.dir,1);
 paint(c,extras.rides,i,178);
 c.restore();return true;
}

export function drawWinterConvoy(c,camera,time){
 const loop=(x,speed)=>((x+time*speed-camera*.4)%2200+2200)%2200-400;
 for(const [i,x,y] of [[0,loop(400,48),452],[1,loop(930,88),465],[2,loop(1490,0),470],[3,loop(1840,69),458]]){
  const step=Math.floor(time*8)%5;
  c.save();c.translate(x,y);
  if(i===3&&step<4)paint(c,extras.scout,step,178);
  else paint(c,extras.winter,i,178);
  c.restore();
 }
}
