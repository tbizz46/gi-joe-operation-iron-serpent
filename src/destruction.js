// Debris is cosmetic. Each part has a lane, height above that lane and its
// own velocity. No collision, targeting or gameplay random numbers are used.
const clampLane=n=>Math.min(745,Math.max(500,n));
export function ignite(state,x,y,ground,power,vehicle=null){
 const blasts=state.blasts??=[];
 const seed=state.blastSerial=(state.blastSerial??0)+1;
 let value=(Math.round(x)*127+Math.round(y)*53+seed*137)>>>0;
 const random=()=>((value=(Math.imul(value,1664525)+1013904223)>>>0)/4294967296);
 const scale=power/14;
 const b={x,y,ground,scale,seed,age:0,life:vehicle?7.5:1.45,parts:[],sparks:[]};
 if(vehicle){
  const {type,dir=1,width,height=0,travel=dir}=vehicle;
  const wheel=['vamp','ram','awe','stinger','asp','ferret'].includes(type);
  b.hull={type,dir,width,x,alt:height,vx:height?travel*115:0,vy:0};
  for(let i=0;i<16;i++){
   const tire=wheel&&i===0;
   const side=(i%2?-1:1)*dir;
   const vx=side*(110+random()*365);
   const size=i<4?.92+random()*.22:.36+random()*.54;
   const lane=clampLane(ground+(random()-.5)*104);
   b.parts.push({index:i<8?i:3+i%5,tire,x:x+side*random()*width*.26,ground:lane,
    alt:Math.max(22,ground-y+(random()-.5)*60),vx,vy:175+random()*530,
    spin:(random()>.5?1:-1)*(5+random()*11),angle:random()*2,size,bounces:0});
  }
 }
 for(let i=0;i<(vehicle?52:27);i++){
  const angle=random()*Math.PI*2,speed=scale*(165+random()*590);
  b.sparks.push({vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-95,life:.21+random()*.59});
 }
 // Dense salvos should never evict a smouldering hull for a tiny flash.
 if(blasts.length>=16){
  const i=blasts.findIndex(event=>!event.hull);
  if(i<0&&!vehicle)return;
  blasts.splice(Math.max(0,i),1);
 }
 blasts.push(b);
 return b;
}

export function advanceBlasts(s,dt,contact){
 if(!s.blasts?.length)return;
 for(const b of s.blasts){
  b.age+=dt;
  if(!b.hull)continue;
  const h=b.hull;
  if(h.alt>0){
   h.vy-=1060*dt;h.alt=Math.max(0,h.alt+h.vy*dt);h.x+=h.vx*dt;
   if(h.alt===0){h.landed=b.age;contact?.(h.x,null,-h.vy);}
  }
  for(const p of b.parts){
   if(!p.resting){
    p.vy-=990*dt;p.alt+=p.vy*dt;p.angle+=p.spin*dt;
    if(p.alt<=0){
     contact?.(p.x,p,-p.vy);
     p.alt=0;p.bounces++;p.vy*=(p.tire?-.55:-.31);
     p.vx*=p.tire?.83:.54;p.spin*=.58;
     if(p.vy<75||p.bounces>=4)p.resting=true;
    }
   }else{
    p.vx*=Math.exp(-(p.tire?2:9)*dt);
    if(p.tire)p.angle+=p.vx*dt/32;
    else p.angle+=(Math.round(p.angle/Math.PI)*Math.PI+.07-p.angle)*Math.min(1,dt*14);
   }
   p.x+=p.vx*dt;
  }
 }
 s.blasts=s.blasts.filter(b=>b.age<b.life);
}
