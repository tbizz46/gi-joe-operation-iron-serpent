import {reinforceCommanders,addGliderSquad} from './cobra-forces.js';
import {equipVehicle} from './vehicle-rigs.js';
export const MISSIONS={
 1:{number:'01',name:'PERIMETER',location:'JUNGLE APPROACH',objective:'BREACH THE COMMAND CENTER',music:'perimeter',bg:'bg',width:3360,next:4},
 4:{number:'02',name:'SWAMP INFILTRATION',location:'CYPRESS BLACKWATER',objective:'DEFEAT ZARTAN & FIREFLY',music:'jungle',bg:'swamp',width:4000,next:11},
 11:{number:'02B',name:'MOONLIT DOJO',location:'MOUNTAIN TEMPLE',objective:'DEFEAT STORM SHADOW AND HIS NINJAS',music:'dojo',bg:'dojo',width:1440,next:2},
 2:{number:'03',name:'COMMAND CENTER',location:'COMMAND CENTER',objective:'DEFEAT MAJOR BLUDD',music:'command',bg:'inside',width:1840,next:10},
 10:{number:'04',name:'CRIMSON TOWER',location:'EXTENSIVE ENTERPRISES · CRIMSON TOWER',objective:'DEFEAT TOMAX & XAMOT',music:'command',bg:'crimson',width:4400,next:5},
 5:{number:'05',name:'DESERT ARSENAL',location:'CRIMSON WEAPONS DEPOT',objective:'DEFEAT DESTRO & THE BARONESS',music:'command',bg:'desert',width:4300,next:6},
 6:{number:'06',name:'SERPENT CITADEL',location:'FROZEN MOUNTAIN PASS',objective:'DEFEAT SERPENTOR',music:'command',bg:'mountain',width:4600,next:3},
 3:{number:'07',name:'JUNGLE SIEGE',location:'JUNGLE AIRFIELD',objective:'REACH THE TOMAHAWK ASSAULT CRAFT',music:'jungle',bg:'jungle',width:3460,next:7},
 7:{number:'08',name:'ARMORED PURSUIT',location:'COBRA SUPPLY ROAD',objective:'BOARD YOUR VEHICLES · STOP THE CONVOY',music:'air',bg:'desert',width:4900,next:8,convoy:true},
 8:{number:'09',name:'COBRA-LA',location:'THE LIVING CITADEL',objective:'DEFEAT PYTHONA & NEMESIS ENFORCER',music:'command',bg:'cobrala',width:4200,next:9},
 9:{number:'10',name:'THE LAST EMPEROR',location:'COBRA-LA SKY GATE',objective:'DEFEAT SERPENTOR’S AIR CHARIOT',music:'air',bg:'cobrala',width:3400,next:null,convoy:true},
};
export const CAMPAIGN_ORDER=[1,4,11,2,10,5,6,3,7,8,9];
const boss=(name,sprite,x,ground,power,hp=650)=>({name,sprite,x,y:ground,ground,hp,max:hp,boss:true,fire:1.5,power,specialTimer:2.6});
export function mixEliteTroops(enemies){
 let infantry=0;
 return enemies.map(e=>{
  if(e.boss||e.vehicle||e.sprite!==5)return e;
  const slot=infantry++%4;
  if(slot!==1&&slot!==3)return e;
  const guard=slot===1;
  return {...e,elite:true,name:guard?'CRIMSON GUARD':'COBRA VIPER',uniform:guard?'crimson-red':'blue-red-visor',sprite:guard?26:27,hp:guard?160:130,max:guard?160:130,damage:guard?8:7,fireInterval:guard?1:1.2};
 });
}
function authoredEnemies(stage){
 if(stage===10){
  const guards=Array.from({length:28},(_,i)=>({sprite:5,x:650+i*105,y:550+i%3*70,ground:550+i%3*70,hp:90,max:90,fire:2}));
  return [...mixEliteTroops(guards),...[1850,2750].map(x=>({name:'COBRA STINGER',sprite:5,vehicle:true,vehicleType:'stinger',rocketVehicle:true,x,y:650,ground:650,hp:300,max:300,fire:2})),boss('TOMAX',24,3420,570,'tomax',1500),boss('XAMOT',25,3940,700,'xamot',1500)];
 }
 if(stage===9)return [...Array.from({length:8},(_,i)=>({name:['COBRA H.I.S.S.','COBRA STINGER','COBRA FERRET','COBRA A.S.P.'][i%4],vehicle:true,vehicleType:['hiss','stinger','ferret','asp'][i%4],rocketVehicle:i%4===1,sprite:5,x:1000+i*140,y:570+(i%3)*65,ground:570+(i%3)*65,hp:320,max:320,fire:2})),{...boss('SERPENTOR / AIR CHARIOT',19,2200,650,'chariot',4200),vehicle:true,chariot:true}];
 if(stage===7)return Array.from({length:18},(_,i)=>({name:['COBRA H.I.S.S.','COBRA STINGER','COBRA FERRET','COBRA A.S.P.'][i%4],vehicle:true,vehicleType:['hiss','stinger','ferret','asp'][i%4],sprite:5,x:1000+i*190,y:560+(i%3)*70,ground:560+(i%3)*70,hp:i%2?400:520,max:i%2?400:520,fire:1.6+i*.2,rocketVehicle:i%4===1}));
 if(stage===8){const guards=Array.from({length:18},(_,i)=>({name:'COBRA-LA ROYAL GUARD',sprite:20,x:750+i*130,y:550+(i%3)*70,ground:550+(i%3)*70,hp:150,max:150,fire:1.5+i*.15}));return [...guards,boss('PYTHONA',21,3250,580,'pythona',1800),boss('NEMESIS ENFORCER',22,3750,680,'nemesis',2600)];}
 if(stage===2)return mixEliteTroops([...Array.from({length:14},(_,i)=>({x:600+i*65,y:650,ground:650,hp:85,max:85,sprite:5,fire:2,boss:false,...(i%5===4?{vehicle:true,vehicleType:'stinger',rocketVehicle:true,name:'COBRA STINGER',hp:230,max:230}:{})})),boss('MAJOR BLUDD',4,1460,700,'bludd',600)]);
 const lanes=[650,550,715,600,680,520,725,630,570,705],count=stage===3?24:stage===1?20:22;
 const enemies=Array.from({length:count},(_,i)=>({x:(stage===3?600:650)+i*(stage===3?105:stage===1?110:130),y:lanes[i%lanes.length],ground:lanes[i%lanes.length],hp:stage===1?70:85,max:stage===1?70:85,sprite:5,fire:1.2+i*.15,boss:false}));
 for(const index of [3,7,11,15,count-1])Object.assign(enemies[index],{vehicle:true,vehicleType:index%3===0?'hiss':'stinger',rocketVehicle:index%3!==0,name:index%3===0?'COBRA H.I.S.S.':'COBRA STINGER',hp:index%3===0?280:230,max:index%3===0?280:230});
 for(const [index,type]of [[7,'ferret'],[11,'asp']])Object.assign(enemies[index],{vehicleType:type,name:type==='ferret'?'COBRA FERRET':'COBRA A.S.P.',rocketVehicle:false,hp:type==='asp'?350:190,max:type==='asp'?350:190});
 if(stage===4)enemies.push(boss('ZARTAN',18,3150,575,'zartan'),boss('FIREFLY',17,3580,700,'firefly'));
 if(stage===5)enemies.push(boss('DESTRO',15,3450,580,'destro',850),boss('BARONESS',16,3900,700,'baroness',700));
 if(stage===6)enemies.push(boss('SERPENTOR',19,4140,650,'serpentor',1800));
 return mixEliteTroops(enemies);
}

export function createEnemies(stage){
 if(stage===11){
  const shadow={...boss('STORM SHADOW',3,1060,650,'shadow',1250),smokeCooldown:3.2,acrobatics:1,jumpTimer:1.35};
  const guards=[-1,1,-1,1].map((side,i)=>{
   const ground=side<0?580:720;
   return {name:'DOJO NINJA',dojoGuard:true,sprite:31,bodyguard:true,leader:'shadow',
    x:side<0?145:860,ground,y:ground,hp:220,max:220,attackSide:side,
    reserve:i>=2,jumpTimer:1.8+i*.35,acrobatics:i%2};
  });
  return [shadow,...guards];
 }
 return addGliderSquad(reinforceCommanders(authoredEnemies(stage)),stage).map(equipVehicle);}

// Cast the closest available infantry slots after the Solo wave reduction.
// Keep authored wave counts, objectives, boss escorts and vehicle crews intact.
const guestCast={
 2:[[925,50,'DR. MINDBENDER']],
 3:[[2700,51,'COBRA COMMANDER']],
 4:[[1300,47,'ZANDAR'],[1950,48,'ZARANA'],[2730,49,'MONKEYWRENCH']],
 8:[[2830,23,'GOLOBULUS'],...[1270,1920,2440].map(x=>[x,52,'COBRA-LA SENTRY'])]
};
export function castEnemies(enemies,stage){
 const slots=enemies.filter(e=>!e.boss&&!e.bodyguard&&!e.vehicle&&!e.glider);
 for(const [mark,sprite,name] of guestCast[stage]||[]){
  if(!slots.length)break;
  slots.sort((a,b)=>Math.abs(a.x-mark)-Math.abs(b.x-mark));
  const e=slots.shift(),hp=Math.max(e.hp,sprite===23?380:170);
  Object.assign(e,{name,sprite,hp,max:hp,elite:true});
 }
}
