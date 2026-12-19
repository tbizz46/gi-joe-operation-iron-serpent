const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));

export function beginDeath(actor,{duration=2.05,air=false}={}){
 if(actor.death)return false;
 const dir=actor.hitDirection||-(actor.dir||1);
 const speed=Math.max(-450,Math.min(actor.vy||0,air?-210:-120));
 const lift=Math.max(0,actor.ground-actor.y);
 // Keep the shoulders off the floor until an airborne casualty has landed.
 const contact=Math.max(.59,(-speed+Math.sqrt(speed*speed+2800*lift))/1400);
 actor.death={time:0,duration,air,dir,contact,lift,speed,opacity:1,angle:0,fall:0,bounce:0};
 actor.melee=null;actor.rollTime=0;actor.flipTime=0;actor.duck=false;
 actor.specialTime=0;actor.smokeTime=0;actor.muzzleTime=0;actor.vy=speed;
 return true;
}
export function tickDeath(actor,dt){
 const d=actor.death;if(!d)return false;
 const t=d.time=Math.min(d.duration,d.time+dt);
 actor.y=actor.ground-Math.max(0,d.lift-d.speed*t-700*t*t);
 actor.vy=actor.y===actor.ground?0:d.speed+1400*t;
 d.fall=clamp(t/d.contact);
 d.bounce=Math.sin(Math.PI*clamp((t-d.contact)/.18));
 d.angle=d.dir*(1.52*ease((d.fall-.21)/.79)+.29*Math.sin(Math.PI*clamp(d.fall/.46))-.13*d.bounce);
 const fade=Math.max(d.duration*.56,d.contact+.2);
 d.opacity=1-ease((t-fade)/Math.max(.01,d.duration-fade));
 if(t>=d.duration){actor.hidden=true;d.opacity=0;return true;}
 return false;
}

// Local rig coordinates. The hips give way before the shoulders strike.
// The trailing leg catches up after impact, while the nearer knee stays bent.
export function fallingPose(pose,d,facing){
 const side=d.dir*facing,t=d.fall;
 const stagger=ease(t/.32),drop=ease((t-.22)/.78),fold=Math.sin(Math.PI*drop);
 const settle=ease((d.time-d.contact)/.31),sweep=ease((t-.24)/.76);
 const hip={
  x:pose.hip.x+side*(stagger*17+drop*37+settle*9),
  y:pose.hip.y*(1-drop)-drop*25+fold*13-d.bounce*7
 };
 const legs=pose.legs.map((leg,i)=>{
  const spread=i?1:-1;
  const start={x:hip.x+(leg.start.x-pose.hip.x)*(1-.7*drop),y:hip.y+spread*drop*3};
  const lift=(i?12:38)*(1-settle)+d.bounce*8;
  const ankle={
   x:leg.ankle.x*(1-sweep)+(hip.x-side*(i?103:74+15*settle))*sweep,
   y:leg.ankle.y*(1-sweep)-(16+lift)*sweep
  };
  const dx=ankle.x-start.x,dy=ankle.y-start.y;
  const bend=Math.sqrt(Math.max(0,55**2-(dx*dx+dy*dy)/4));
  const knee={
   x:leg.knee.x*(1-stagger)+stagger*((start.x+ankle.x)/2+(1-drop)*bend),
   y:leg.knee.y*(1-stagger)+stagger*Math.min(-17,(start.y+ankle.y)/2-drop*bend)
  };
  return {start,knee,ankle,pitch:leg.pitch*(1-drop)+side*drop*(i?1.3:.85)};
 });
 return {hip,legs,lean:pose.lean*(1-stagger),angle:d.angle*facing,tuck:0,spin:0};
}

export function drawFallGround(c,x,ground,h,d){
 const reach=d.fall;
 c.save();c.translate(x,ground);c.scale(h/240,h/240);
 c.fillStyle='#0a0b0dcc';c.globalAlpha*=.55;
 c.beginPath();c.ellipse(d.dir*55*reach,0,49+76*reach,9,0,0,Math.PI*2);c.fill();
 const t=clamp((d.time-d.contact)/.36);
 if(t>0&&t<1){
  c.globalAlpha*=1-t;
  for(let i=0;i<14;i++){
   const dx=(i%2?1:-1)*(8+i*5);
   const px=d.dir*97+dx*(.46+t),py=-3-(12+i%5*6)*4*t*(1-t);
   c.fillStyle=i%3?'#e5cca688':'#93806e99';
   c.beginPath();c.ellipse(px,py,(4+i%5)*(.6+t),3+5*t,0,0,Math.PI*2);c.fill();
  }
 }
 c.restore();
}
