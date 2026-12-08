// One projection for the entire ground battlefield. Physics stays in world
// coordinates; size, position and occlusion are applied only when drawing.
export const VANISHING_X=720,FLOOR_HORIZON=430;
const lane=g=>Math.max(500,Math.min(745,g??650));
export function depthScale(ground=650){const g=lane(ground);return g<=650?.5+(g-500)/300:1+(g-650)*.28/95;}
export function projectGround(ground=650){const g=lane(ground);return g<=650?FLOOR_HORIZON+(g-500)*(650-FLOOR_HORIZON)/150:650+(g-650)*125/95;}
export function groundAtScreen(y){return y<=650?500+(y-FLOOR_HORIZON)*150/(650-FLOOR_HORIZON):650+(y-650)*95/125;}
export function projectPoint(x,y,ground=650,camera=0){const scale=depthScale(ground);return {x:VANISHING_X+(x-camera-VANISHING_X)*scale,y:projectGround(ground)-(ground-y)*scale,scale};}
export function unprojectX(screenX,ground=650,camera=0){return camera+VANISHING_X+(screenX-VANISHING_X)/depthScale(ground);}
export function viewBounds(ground,camera,width=1440,margin=100){return {left:unprojectX(margin,ground,camera),right:unprojectX(width-margin,ground,camera)};}
export function depthOrder(items){return items.sort((a,b)=>a.lane-b.lane||(a.order??0)-(b.order??0));}
export function characterHeight(entity){return (entity.sprite===22?205:entity.boss?172:entity.vehicle?165:entity.hero?155:146)*depthScale(entity.ground);}
