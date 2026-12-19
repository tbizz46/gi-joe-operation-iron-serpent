// Render-only units on the 1440 x 800 battlefield. Repeated blasts refresh
// the envelope without resetting the oscillation or adding unlimited travel.
export function shakeScreen(s,power=12){
 const previous=s.shock;
 if(previous&&power<previous.strength)return;
 const strength=Math.min(18,power);
 const duration=.09+strength*.019;
 s.shock={strength,remaining:duration,clock:previous?.clock??0};
}
export function advanceShake(s,dt){
 const shock=s.shock;
 if(!shock)return;
 shock.clock+=dt;
 shock.remaining-=dt;
 if(shock.remaining<=0){s.shock=null;return;}
 shock.strength*=Math.pow(shock.remaining/(shock.remaining+dt),1.5);
}

export function cameraKick(shock,reducedMotion=false){
 if(!shock||reducedMotion)return {x:0,y:0,zoom:1};
 const {strength,clock}=shock;
 const wave=clock*2*Math.PI;
 const x=strength*(.77*Math.cos(12*wave)+.23*Math.sin(19*wave));
 const y=strength*(-.57*Math.cos(15*wave)+.16*Math.sin(23*wave));
 // A small push in covers the exposed edges at every point in the decay.
 return {x,y,zoom:1+strength/520};
}
