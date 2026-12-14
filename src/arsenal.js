import {viewBounds} from './depth.js';
export const WEAPONS={
 rifle:{name:'ASSAULT RIFLE',damage:14,interval:.12,ammo:180,art:3},
 heavy:{name:'HEAVY MACHINE GUN',damage:27,interval:.085,ammo:100,art:3},
 minigun:{name:'ROTARY MINIGUN',damage:20,interval:.045,ammo:180,art:1},
 grenade:{name:'GRENADE LAUNCHER',damage:135,interval:.7,ammo:12,art:4},
 launcher:{name:'ROCKET LAUNCHER',damage:170,interval:.85,ammo:8,art:2},
};
export function newLoadout(){return{weapon:'rifle',ammo:{rifle:180,heavy:0,minigun:0,grenade:0,launcher:0},specialCooldown:0,specialUses:0};}
export function createDrop(enemy,serial,{camera=0,worldWidth=Infinity}={}){
 const kind=enemy.vehicle?'launcher':enemy.boss?'minigun':serial%6===0?'grenade':serial%4===1?'heavy':serial%4===3?'minigun':'ammo';
 const ground=enemy.ground??650,bounds=viewBounds(ground,camera),left=Math.max(100,bounds.left),right=Math.min(worldWidth-100,bounds.right),x=Math.max(left,Math.min(right,enemy.x??left));
 return{id:serial,x,ground,y:ground,kind,life:55};
}
export function canCollectDrop(actor,drop){return !actor.hidden&&drop.life>0&&Math.abs(actor.x-drop.x)<54&&Math.abs(actor.ground-drop.ground)<24&&Math.abs(actor.y-actor.ground)<15;}
export function collectDrop(loadout,drop){
 if(drop.kind==='ammo'){for(const [key,amount]of Object.entries({rifle:75,heavy:45,minigun:75,grenade:4,launcher:2}))loadout.ammo[key]=Math.min(['launcher','grenade'].includes(key)?24:600,loadout.ammo[key]+amount);return 'AMMO RESUPPLIED';}
 const weapon=WEAPONS[drop.kind];loadout.weapon=drop.kind;loadout.ammo[drop.kind]=Math.min(['launcher','grenade'].includes(drop.kind)?24:600,loadout.ammo[drop.kind]+weapon.ammo);return weapon.name+' EQUIPPED';
}
export function spendRound(loadout){if(loadout.ammo[loadout.weapon]<=0){if(loadout.weapon!=='rifle'&&loadout.ammo.rifle>0)loadout.weapon='rifle';else return null;}const weapon=loadout.weapon;loadout.ammo[weapon]--;return{...WEAPONS[weapon],kind:weapon};}
export function cycleWeapon(loadout){const keys=Object.keys(WEAPONS),start=keys.indexOf(loadout.weapon);for(let i=1;i<=keys.length;i++){const key=keys[(start+i)%keys.length];if(loadout.ammo[key]>0){loadout.weapon=key;return key;}}return loadout.weapon;}
