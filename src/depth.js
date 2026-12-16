// One projection for the entire ground battlefield. Physics stays in world
// coordinates; lanes change vertical position and draw order, never sprite size.
export const FLOOR_HORIZON=440;
const lane=g=>Math.max(500,Math.min(745,g??650));
export function depthScale(){return 1;}
// A single slope prevents a straight flight path bending at the middle lane.
export function projectGround(ground=650){return 650+(lane(ground)-650)*1.4;}
export function groundAtScreen(y){return 650+(y-650)/1.4;}
export function projectPoint(x,y,ground=650,camera=0){return {x:x-camera,y:projectGround(ground)-(ground-y),scale:1};}
export function unprojectX(screenX,ground=650,camera=0){return camera+screenX;}
export function viewBounds(ground,camera,width=1440,margin=100){return {left:unprojectX(margin,ground,camera),right:unprojectX(width-margin,ground,camera)};}
export function depthOrder(items){return items.sort((a,b)=>a.lane-b.lane||(a.order??0)-(b.order??0));}
export const HERO_HEIGHT=180;
export function characterHeight(entity){return (entity.sprite===22?205:entity.boss?187:entity.vehicle?165:entity.hero?HERO_HEIGHT:164)*depthScale(entity.ground);}
