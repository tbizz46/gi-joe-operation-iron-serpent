import {projectGround,projectPoint} from './depth.js';

export const keyboardSpecials=['Q','R','T','X'],mouseSpecials=['W','A','S','D'];
export function canvasPoint(event,canvas){
 const rect=canvas.getBoundingClientRect();
 return {x:(event.clientX-rect.left)*canvas.width/rect.width,
         y:(event.clientY-rect.top)*canvas.height/rect.height};
}

// The cursor guides travel, never weapon aim. Use the standing centre
// in screen space so jumping or crouching won't steer into another lane.
export function steerTo(s,point){
 const flight=s.encounter?.phase==='flight',craft=flight&&s.encounter.craft;
 const centre=flight?projectPoint(craft.x,craft.y,craft.lane):
  {x:s.x-s.camera,y:projectGround(s.ground)-90};
 let dx=point.x-centre.x,dy=point.y-centre.y;
 // Clamp the destination to the play surface so an unreachable cursor
 // above the floor cannot slow a horizontal run along the back wall.
 const low=s.mounted?520:500,high=s.mounted?735:745;
 const lane=flight?craft.lane:s.ground;
 dy=Math.min(projectGround(high)-projectGround(lane),Math.max(projectGround(low)-projectGround(lane),dy));
 if(Math.abs(dx)<14)dx=0;
 if(Math.abs(dy)<12)dy=0;
 const n=Math.max(flight?110:44,Math.hypot(dx,dy));
 return {dx:dx/n,dy:dy/n};
}
export function travelInput(keys){
 const x=Number(keys.has('d')||keys.has('ArrowRight'))-Number(keys.has('a')||keys.has('ArrowLeft'));
 const y=Number(keys.has('s')||keys.has('ArrowDown'))-Number(keys.has('w')||keys.has('ArrowUp'));
 const length=Math.hypot(x,y);
 if(length)return {dx:x/length,dy:y/length};
 return keys.steering??{dx:0,dy:0};
}
