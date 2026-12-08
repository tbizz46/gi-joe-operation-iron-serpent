// Belt-scroller perspective comes from the feet's lane, never jump height.
export function depthScale(ground=650){return 1+(Math.max(500,Math.min(745,ground))-650)*.0022;}
export function characterHeight(entity){return (entity.sprite===22?205:entity.boss?172:entity.vehicle?165:entity.hero?155:146)*depthScale(entity.ground);}
