export function advanceMotion(entity,dx,dt,ground=650){
  entity.stride=(entity.stride||0)+Math.abs(dx)*.045;
  const moving=Math.abs(dx)>dt*12;
  entity.run=(entity.run||0)+((moving?1:0)-(entity.run||0))*Math.min(1,dt*14);
  const air=Math.max(0,ground-entity.y);
  if(entity.air>1&&air===0)entity.landing=1;
  entity.air=air;entity.landing=Math.max(0,(entity.landing||0)-dt*7);
}
