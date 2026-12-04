export const MISSIONS={
 1:{number:'01',name:'PERIMETER',location:'JUNGLE APPROACH',objective:'BREACH THE COMMAND CENTER',music:'perimeter',bg:'bg',width:3360,next:4},
 4:{number:'02',name:'SWAMP INFILTRATION',location:'CYPRESS BLACKWATER',objective:'DEFEAT ZARTAN & FIREFLY',music:'jungle',bg:'swamp',width:4000,next:2},
 2:{number:'03',name:'COMMAND CENTER',location:'COMMAND CENTER',objective:'DEFEAT STORM SHADOW & MAJOR BLUDD',music:'command',bg:'inside',width:1840,next:5},
 5:{number:'04',name:'DESERT ARSENAL',location:'CRIMSON WEAPONS DEPOT',objective:'DEFEAT DESTRO & THE BARONESS',music:'command',bg:'desert',width:4300,next:6},
 6:{number:'05',name:'SERPENT CITADEL',location:'FROZEN MOUNTAIN PASS',objective:'DEFEAT SERPENTOR',music:'command',bg:'mountain',width:4600,next:3},
 3:{number:'06',name:'JUNGLE SIEGE',location:'JUNGLE AIRFIELD',objective:'REACH THE TOMAHAWK ASSAULT CRAFT',music:'jungle',bg:'jungle',width:3460,next:null},
};
export const CAMPAIGN_ORDER=[1,4,2,5,6,3];
const boss=(name,sprite,x,ground,power,hp=650)=>({name,sprite,x,y:ground,ground,hp,max:hp,boss:true,fire:1.5,power,specialTimer:2.6});
export function createEnemies(stage){
 if(stage===2)return[boss('STORM SHADOW',3,1000,560,'shadow',500),boss('MAJOR BLUDD',4,1460,700,'bludd',600)];
 const lanes=[650,550,715,600,680,520,725,630,570,705],count=stage===3?10:stage===1?8:7;
 const enemies=Array.from({length:count},(_,i)=>({x:(stage===3?600:650)+i*(stage===3?240:stage===1?280:330),y:lanes[i],ground:lanes[i],hp:stage===1?70:85,max:stage===1?70:85,sprite:5,fire:1.2+i*.15,boss:false}));
 for(const index of [3,count-1])Object.assign(enemies[index],{vehicle:true,name:'COBRA H.I.S.S.',hp:220,max:220});
 if(stage===4)enemies.push(boss('ZARTAN',18,3150,575,'zartan'),boss('FIREFLY',17,3580,700,'firefly'));
 if(stage===5)enemies.push(boss('DESTRO',15,3450,580,'destro',850),boss('BARONESS',16,3900,700,'baroness',700));
 if(stage===6)enemies.push(boss('SERPENTOR',19,4140,650,'serpentor',1800));
 return enemies;
}
