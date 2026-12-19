// Each discharge starts a short shoulder impulse. The hips absorb it later.
// Durations are in seconds, tuned to leave a recovery beat between rounds.
export const RECOIL_TIME=.24;
const impulses={
 rifle:[.69,.098],heavy:[1.28,.079],minigun:[1.04,.048],
 launcher:[1.4,.176],grenade:[1.1,.146]
};
export function recoilPose(a){
 const idle={kick:0,load:0,angle:0};
 if(!(a.recoilTime>0)||a.death||a.melee||a.rollTime||a.flipTime)return idle;
 const [power,period]=impulses[a.firingWeapon]??impulses.rifle;
 const t=Math.max(0,RECOIL_TIME-a.recoilTime);
 const strength=power*(a.duck?.72:1)*(a.firingWeapon==='rifle'&&[5,17,30,33].includes(a.sprite)?1.35:1);
 // Fast rearward travel, then a small damped return. A heavy gun settles
 // more slowly than a rifle. No timer runs between volleys.
 const attack=Math.min(.018,period*.29);
 const pulse=t<attack?Math.sin(t/attack*Math.PI/2):
  Math.cos(Math.min(1,(t-attack)/(period-attack))*Math.PI)*.5+.5;
 const tail=Math.max(0,(t-period)*28);
 const kick=strength*(pulse-.12*Math.sin(tail)*Math.exp(-tail));
 const load=strength*Math.sin(Math.PI*Math.min(1,t/.16))*Math.exp(-t*7);
 return {kick,load,angle:-.061*kick};
}
