// One complete left/right stride, in world pixels. Keep phase on the actor
// so crossing lanes, swapping leaders and culling never restart a step.
export const STRIDE=224;
const step=(a,b,t)=>a+Math.max(-t,Math.min(t,b-a));
export function advanceMotion(entity,distance,dt,ground=650,dx=distance){
  distance=Math.abs(distance);
  entity.stride=(entity.stride||0)+distance*.045;
  const moving=distance>dt*12;
  const air=Math.max(0,ground-entity.y);
  if(entity.air>1&&air===0)entity.landing=1;
  entity.air=air;entity.landing=Math.max(0,(entity.landing||0)-dt*6);
  const m=entity.motion??={phase:0,along:1,crouch:0,pace:0,retreat:0};
  // Keep the breathing cycle with the operative through camera cuts,
  // pauses and changes of leader. Offset the cast so formations don't bob in sync.
  m.beat=((m.beat??(entity.x||0)*.009)+dt)%12;
  m.crouch=step(m.crouch,entity.duck?1:0,dt*9);
  if(air>1||entity.rollTime)return;
  // When coming to rest, keep the leading leg in front.
  if(!moving&&entity.run===1){
    m.switchLead=m.along>.5&&m.phase>.29&&m.phase<.79;
    m.braking=m.pace;
  }
  m.braking=moving?0:Math.max(0,(m.braking||0)-dt*3.6);
  entity.run=step(entity.run||0,moving?1:0,dt*8);
  if(moving&&!entity.mounted){
    const facing=Math.sign((entity.aim?.x??entity.x)-entity.x)||entity.dir||1;
    const backward=dx*facing<0&&Math.abs(dx)>distance*.1;
    const pace=Math.min(1,distance/Math.max(1e-6,dt*280));
    m.retreat=step(m.retreat,backward?1:0,dt*8);
    m.pace=step(m.pace,pace,dt*10);
    m.along=step(m.along,Math.abs(dx)/distance,dt*9);
    const stride=STRIDE*(.55+.45*pace);
    m.phase=(m.phase+(backward?-1:1)*distance/stride+1)%1;
  }
}
