// Widths in the 1440px arena. A standing operative is 180px tall.
// Aircraft use a wider camera framing in the dogfight.
export const widths={
 vamp:366,mobat:465,ram:222,awe:350,
 hiss:398,stinger:362,ferret:240,asp:280,
 glider:313,chariot:435,tomahawk:514,rattler:500
};
// The painted Tomahawk is registered on a 610-unit wide reference plane,
// centred on the cabin, with the tyres 131 units below the origin.
export const parkedWidth=1000;
export const parkedY=650-131*parkedWidth/610;
export const sillRise=74*parkedWidth/610;
export const airPorts={
 gunX:289*widths.tomahawk/610,gunY:73*widths.tomahawk/610,
 podX:-121*widths.tomahawk/610,podY:24*widths.tomahawk/610,
 jetX:widths.rattler*.474,jetY:widths.rattler*.115
};

// Vehicles are parked in staggered lanes so neither the tank nor the
// motorcycle is hidden behind the lead jeep.
export const motorPool=[{x:602,lane:650},{x:272,lane:536},{x:188,lane:727}];
export const hullHeights={vamp:244,mobat:225,ram:180,awe:235,ferret:170,asp:243,hiss:245,stinger:246};
