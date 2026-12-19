import {projectPoint} from './depth.js';

// In world pixels, measured between the two planted stances. At this
// separation a punch reaches the guard and a kick can extend past it.
export const GUARD_GAP=126;
export const DOJO_REACH={punch:134,kick:146,sword:192};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const visible=a=>a.hp>0&&!a.dead&&!a.death&&!a.hidden&&!a.reserve&&!(a.smokeTime>0);
const feet=a=>projectPoint(a.x,a.y,a.ground).y;

export function dojoGap(a,b){
 // Reserve landing space even at the top of a flip. A fighter on a
 // different lane can pass behind once the silhouettes clear each other.
 const depth=Math.min(Math.abs(a.ground-b.ground)*1.4,Math.abs(feet(a)-feet(b)));
 const t=clamp((depth-62)/126,0,1);
 const gap=!!a.hero===!!b.hero?138:GUARD_GAP;
 return gap*(1-t*t*(3-2*t));
}

export function lineUpDojo(s){
 const mates=s.squad.filter(visible);
 if(!mates.length)return;
 // Open on separate pairs, leaving the centre lane to the player.
 const place=(a,x,y)=>Object.assign(a,{x,ground:y,y});
 place(mates[0],310,544);
 if(mates[1]){
  place(mates[1],1010,735);
  place(s.enemies[0],795,650);
  place(s.enemies.find(a=>a.dojoGuard&&a.attackSide===1&&!a.reserve),1250,735);
 }
}

// Solve the entire line, including allies, at once. The forward pass
// reserves room at the left wall. Work back from the right wall and
// the player, then fit each fighter inside its legal interval. Pairwise
// pushes alone would shove a neighbour back through somebody else.
export function separateDojo(s){
 const row=[s,...s.squad,...s.enemies].filter(visible).sort((a,b)=>a.x-b.x);
 const limit=s.worldWidth-100;
 const gaps=row.map((a,i)=>row.slice(0,i).map(b=>dojoGap(a,b)));
 const left=[];
 function lower(i,positions){
  let x=100;
  for(let j=0;j<i;j++)x=Math.max(x,positions[j]+gaps[i][j]);
  return x;
 }
 for(let i=0;i<row.length;i++)left.push(lower(i,left));
 const right=[];
 for(let i=row.length-1;i>=0;i--){
  let x=limit;
  for(let j=i+1;j<row.length;j++)x=Math.min(x,right[j]-gaps[j][i]);
  right[i]=row[i]===s?clamp(s.x,left[i],x):x;
 }
 const placed=[];
 for(let i=0;i<row.length;i++){
  const a=row[i];
  a.x=clamp(a.x,lower(i,placed),right[i]);
  placed.push(a.x);
 }
}

export function dojoContact(actor,target,kind){
 if(!visible(target)||Math.abs(actor.ground-target.ground)>26)return null;
 const distance=(target.x-actor.x)*actor.dir;
 const offset=feet(target)-feet(actor);
 if(distance<=0||distance>DOJO_REACH[kind]||Math.abs(offset)>38)return null;
 return {distance,offset};
}
