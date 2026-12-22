import {recruits} from './recruits.js';
export const ROSTER=[
 {id:'duke',name:'Duke',sprite:0,role:'Squad leader',special:'Rally',detail:'Double squad damage for 8 seconds.',cooldown:14,color:'#b4fa36'},
 {id:'scarlett',name:'Scarlett',sprite:1,role:'Intelligence',special:'Explosive bolt',detail:'Fire an explosive bolt straight along your lane.',cooldown:10,color:'#ffbd56'},
 {id:'snake',name:'Snake Eyes',sprite:2,role:'Commando',special:'Blade dash',detail:'Dash through enemies with a protected sword strike.',cooldown:11,color:'#dbe8ff'},
 {id:'roadblock',name:'Roadblock',sprite:6,role:'Heavy gunner',special:'Suppression',detail:'Unleash a wide burst and stun nearby enemies.',cooldown:13,color:'#ffd96c'},
 {id:'flint',name:'Flint',sprite:7,role:'Warrant officer',special:'Breach',detail:'Detonate three charges under nearby enemies.',cooldown:12,color:'#ff975c'},
 {id:'ladyjaye',name:'Lady Jaye',sprite:8,role:'Covert operations',special:'Javelin',detail:'Pierce every enemy in the firing lane.',cooldown:10,color:'#b2e876'},
 {id:'gungho',name:'Gung-Ho',sprite:9,role:'Marine',special:'Shockwave',detail:'Slam the ground to damage and stun nearby enemies.',cooldown:12,color:'#78e4d8'},
 {id:'beachhead',name:'Beach Head',sprite:10,role:'Ranger',special:'Ambush',detail:'Cloak the squad briefly and strike a nearby target.',cooldown:15,color:'#a3cb87'},
 {id:'shipwreck',name:'Shipwreck',sprite:11,role:'Sailor',special:'Depth charge',detail:'Lay three timed explosive charges.',cooldown:12,color:'#75baff'},
 {id:'stalker',name:'Stalker',sprite:12,role:'Recon ranger',special:'Recon',detail:'Mark enemies, slow their attacks and give each Joe 120 rifle rounds.',cooldown:14,color:'#a0e45b'},
 {id:'doc',name:'Doc',sprite:13,role:'Combat medic',special:'Field medic',detail:'Restore 65 HP to each surviving Joe and clear venom.',cooldown:20,color:'#ff8888'},
 {id:'jinx',name:'Jinx',sprite:14,role:'Ninja',special:'Whirlwind',detail:'Spin through nearby enemies and deflect incoming shots.',cooldown:11,color:'#ff78b2'},
 {id:'sarge',name:'Sergeant Slaughter',sprite:34,role:'Drill instructor',special:'Hold the line',detail:'Shield the squad for 5 seconds and stun nearby foes for 3 seconds.',cooldown:16,color:'#ffb451'},
 ...recruits,
];
export const DEFAULT_SQUAD=['duke','scarlett','snake'];
export const hero=id=>ROSTER.find(h=>h.id===id)||ROSTER[0];
export function validSquad(ids){return Array.isArray(ids)&&ids.length===3&&new Set(ids).size===3&&ids.every(id=>ROSTER.some(h=>h.id===id));}
export function readSquad(){try{const ids=JSON.parse(localStorage.getItem('joe-squad'));return validSquad(ids)?ids:[...DEFAULT_SQUAD];}catch{return [...DEFAULT_SQUAD];}}
