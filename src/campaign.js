export const MISSIONS={
 1:{number:'01',name:'PERIMETER',location:'JUNGLE APPROACH',objective:'BREACH THE COMMAND CENTER',music:'perimeter',bg:'bg',width:3360,next:4},
 4:{number:'02',name:'SWAMP INFILTRATION',location:'CYPRESS BLACKWATER',objective:'DEFEAT ZARTAN & FIREFLY',music:'jungle',bg:'swamp',width:4000,next:2},
 2:{number:'03',name:'COMMAND CENTER',location:'COMMAND CENTER',objective:'DEFEAT STORM SHADOW & MAJOR BLUDD',music:'command',bg:'inside',width:1840,next:5},
 5:{number:'04',name:'DESERT ARSENAL',location:'CRIMSON WEAPONS DEPOT',objective:'DEFEAT DESTRO & THE BARONESS',music:'command',bg:'desert',width:4300,next:6},
 6:{number:'05',name:'SERPENT CITADEL',location:'FROZEN MOUNTAIN PASS',objective:'DEFEAT SERPENTOR',music:'command',bg:'mountain',width:4600,next:3},
 3:{number:'06',name:'JUNGLE SIEGE',location:'JUNGLE AIRFIELD',objective:'REACH THE TOMAHAWK ASSAULT CRAFT',music:'jungle',bg:'jungle',width:3460,next:7},
 7:{number:'07',name:'ARMORED PURSUIT',location:'COBRA SUPPLY ROAD',objective:'BOARD YOUR VEHICLES · STOP THE CONVOY',music:'air',bg:'desert',width:4900,next:8,convoy:true},
 8:{number:'08',name:'COBRA-LA',location:'THE LIVING CITADEL',objective:'DEFEAT PYTHONA & NEMESIS ENFORCER',music:'command',bg:'cobrala',width:4200,next:9},
 9:{number:'09',name:'THE LAST EMPEROR',location:'COBRA-LA SKY GATE',objective:'DEFEAT SERPENTOR’S AIR CHARIOT',music:'air',bg:'cobrala',width:3400,next:null,convoy:true},
};
export const CAMPAIGN_ORDER=[1,4,2,5,6,3,7,8,9];
const boss=(name,sprite,x,ground,power,hp=650)=>({name,sprite,x,y:ground,ground,hp,max:hp,boss:true,fire:1.5,power,specialTimer:2.6});
export function createEnemies(stage){
 if(stage===9)return [{...boss('SERPENTOR / AIR CHARIOT',19,2200,650,'chariot',4200),vehicle:true,chariot:true}];
 if(stage===7)return Array.from({length:9},(_,i)=>({name:i%2?'COBRA STINGER':'COBRA H.I.S.S.',vehicle:true,vehicleType:i%2?'stinger':'hiss',sprite:5,x:1100+i*390,y:560+(i%3)*70,ground:560+(i%3)*70,hp:i%2?400:520,max:i%2?400:520,fire:1.6+i*.2,rocketVehicle:i%2===1}));
 if(stage===8){const guards=Array.from({length:7},(_,i)=>({name:'COBRA-LA ROYAL GUARD',sprite:20,x:750+i*340,y:550+(i%3)*70,ground:550+(i%3)*70,hp:150,max:150,fire:1.5+i*.15}));return [...guards,boss('PYTHONA',21,3250,580,'pythona',1050),boss('NEMESIS ENFORCER',22,3750,680,'nemesis',1450)];}
 if(stage===2)return[...Array.from({length:4},(_,i)=>({x:600+i*200,y:650,ground:650,hp:85,max:85,sprite:5,fire:2,boss:false})),boss('STORM SHADOW',3,1000,560,'shadow',500),boss('MAJOR BLUDD',4,1460,700,'bludd',600)];
 const lanes=[650,550,715,600,680,520,725,630,570,705],count=stage===3?10:stage===1?8:7;
 const enemies=Array.from({length:count},(_,i)=>({x:(stage===3?600:650)+i*(stage===3?240:stage===1?280:330),y:lanes[i],ground:lanes[i],hp:stage===1?70:85,max:stage===1?70:85,sprite:5,fire:1.2+i*.15,boss:false}));
 for(const index of [3,count-1])Object.assign(enemies[index],{vehicle:true,name:'COBRA H.I.S.S.',hp:220,max:220});
 if(stage===4)enemies.push(boss('ZARTAN',18,3150,575,'zartan'),boss('FIREFLY',17,3580,700,'firefly'));
 if(stage===5)enemies.push(boss('DESTRO',15,3450,580,'destro',850),boss('BARONESS',16,3900,700,'baroness',700));
 if(stage===6)enemies.push(boss('SERPENTOR',19,4140,650,'serpentor',1800));
 return enemies;
}
