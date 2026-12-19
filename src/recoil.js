// One impulse per discharge, shared by both factions. Timing follows the
// weapon cadence so held fire settles briefly before the next shot.
export const RECOIL_TIME=.24;
const impulses={
 rifle:[1.02,.118],heavy:[1.47,.083],minigun:[1.14,.045],
 launcher:[1.48,.19],grenade:[1.2,.155]
};
export function recoilPose(a){
 if(!(a.recoilTime>0)||a.death||a.melee||a.rollTime||a.flipTime)return {kick:0,load:0,angle:0};
 const [power,period]=impulses[a.firingWeapon]??impulses.rifle;
 const t=Math.max(0,RECOIL_TIME-a.recoilTime);
 const strength=power*(a.duck?.72:1);
 // Hold the peak through a second frame so even isolated shots read at
 // game scale. The shoulder returns first, followed by the hips and knees.
 const attack=Math.min(.016,period*.27),hold=Math.min(.041,period*.43);
 const release=Math.max(0,Math.min(1,(t-hold)/(period-hold)));
 const pulse=t<attack?Math.sin(t/attack*Math.PI/2):.5+.5*Math.cos(release*Math.PI);
 const tail=Math.max(0,(t-period)*35);
 const kick=strength*(pulse-.19*Math.sin(tail)*Math.exp(-tail));
 const load=strength*Math.sin(Math.PI*Math.min(1,t/.21))*Math.exp(-t*6);
 return {kick,load,angle:-.074*kick};
}
