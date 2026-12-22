import {cartoonReady,drawCartoon,drawCartoonShot,drawRaidVehicle,drawWinterConvoy} from './cartoon.js';
import {castEnemies} from './campaign.js';
import {showGuide,syncGuide} from './action-guide.js';
import {canvasPoint,steerTo,keyboardSpecials,mouseSpecials} from './steering.js';
import {widths,parkedWidth,parkedY,hullHeights} from './vehicle-scale.js';
import {controller,highlight,moveHighlight} from './controller.js';
import {ignite,advanceBlasts} from './destruction.js';
import {addDestruction,loadCombustion} from './destruction-art.js';
import {shakeScreen,advanceShake,cameraKick} from './screen-shake.js';
import {recoilPose} from './recoil.js';
import {registerFighter,weaponSocket,drawFieldPose} from './fighting-stance.js';
import {soloEnemies,soloMoves,soloName,combos,soloReady,useSoloMove,tickSolo} from './solo.js';
import {crosses} from './special-art.js';
import {lineUpDojo,separateDojo} from './dojo-contact.js';
import {DOJO,ninja,bladeAttack,bladeGuard,bladeKit,combatKey,vanished,disappear,tickSmoke} from './ninja.js';
import {dojoReady,drawFighter,drawSmoke,drawDojo} from './dojo-art.js';
import {drawVehicleSpecial,specialArtReady} from './special-art.js';
import {HERO_HP} from './squad-life.js';
import {instructorReady} from './instructor.js';
import {hitPose} from './combat-feedback.js';
import {cobraJoints} from './cobra-rig.js';
import {loadCastArt} from './cast-art.js';
import {focusCandidates,cycleFocus,beginOperation,levels,capture,readRecord,recordClear,award,assignments} from './operations.js';
import {cover,fieldMarker,holdProgress,radar} from './field-art.js';
import {drawLauncher,launcherSprite} from './launcher-art.js';
import {drawGlider,airRaidArtReady,airRaidArtStatus} from './air-raid-art.js';
import {withinBlast,syncTransport} from './vehicle-rigs.js';
import {markFallen,reviveTarget,updateRevival,createHealthDrop,shouldDropHealth,healthCollector,collectHealth,relocateRescues} from './field-medicine.js';
import {medicalArtReady,medicalArtStatus,drawRescueBeacon} from './medical-art.js';
import {biologicalArtReady,biologicalArtStatus,drawOrganicAttack} from './biological-art.js';
import {isAlive,livingCrew,exchangeLeader,nextSurvivor,damageOperative} from './squad-life.js';
import {nearestTarget} from './targeting.js';
import {aimPose} from './target-pose.js';
import {releaseStar,advanceStar} from './dojo-weapons.js';
import {drawStarFlight} from './dojo-weapon-art.js';
import {startMelee,tickMelee,enemyMelee,dojoAttack,supportBlade} from './close-combat.js';
import {beginDeath,tickDeath} from './death-motion.js';
import {meleeArtReady,meleeArtStatus,guardFrame} from './melee-art.js';
import {drawWorldBullet,drawWorldPickup,drawWorldBomb,drawWorldParticle,drawWorldCharge} from './world-render.js';
import {advanceProjectile,advanceGrenade,throwGrenade} from './projectiles.js';
import {addScenery,loadScenery,makeScenery} from './scenery.js';
import {drawWorldBackground} from './world-background.js';
import {depthScale,characterHeight,projectPoint,projectGround,depthOrder,viewBounds} from './depth.js';
import {prepareEncounters,updateEncounters,encounterSnapshot} from './encounters.js';
import {BattleVoices,storyLines,BATTLE_CRIES} from './story.js';
import {VEHICLES,VEHICLE_SPECIALS,assignVehicles,canBoardConvoy,boardConvoy,exitConvoy,convoyTransition,vehicleSpot,updateConvoyBoarding,driveConvoy,vehicleShot,activateVehicleSpecial} from './ground-vehicles.js';
import {expansionArtReady,expansionArtStatus,drawLandVehicle,drawTowRig,drawChariot,drawStoryPanel,drawHoverGroundWash} from './expansion-art.js';
import {assetURL} from './asset-url.js';
import {settleFighter,updateEnemyMotion} from './enemy-motion.js';
import {combatFXStatus,combatFXReady,registerShot,registerHit,tickCombatPose,gunMuzzle,createGunshot,newComicImpact,drawFlame,drawRocket,drawComicImpacts} from './combat-fx.js';
import {ROSTER,hero,readSquad,validSquad} from './roster.js';
import {WEAPONS,newLoadout,createDrop,collectDrop,canCollectDrop,spendRound,cycleWeapon} from './arsenal.js';
import {comebackReady,tryComeback} from './comeback.js';
import {advanceSpecial,activateSpecial,updateBossSpecial} from './specials.js';
import {loadExpandedArtwork,portraitURL} from './expanded-art.js';
import {storedTheme,saveTheme} from './theme-storage.js';
import { GameAudio } from './music.js';
import { MISSIONS, CAMPAIGN_ORDER, createEnemies } from './campaign.js';
import { faceEnemy,trackTarget } from './targeting.js';
import { flightMoves, useFlightMove, createEncounter, canBoard, beginBoarding, updateBoarding, updateGroundSiege, updateAirBattle, AIRFIELD_X, RATTLER_WORLD_X, approachPose } from './air-combat.js';
import { siegeArtStatus, siegeArtReady, drawCraft, drawRotorWash, drawHiss, drawRattler, drawSiegeProjectiles, drawAirBattle } from './siege-art.js';
import { bulletHits } from './combat-math.js';
import { actionAtlasStatus, actionAtlasReady } from './action-atlas.js';
import { movePlayer, moveSquad, isRolling, hitHeight, muzzleHeight, ROLL_COOLDOWN } from './movement.js';
import { runAtlasStatus, runAtlasReady } from './run-atlas.js';
import { loadOriginalArtwork } from './character-art.js';
import { sampleActor, characterStatus } from './motion-sampler.js';
import { drawCharacter, advanceMotion } from './character-animation.js';
const $=id=>document.getElementById(id);
const canvas=$('game'),ctx=canvas.getContext('2d');
ctx.imageSmoothingQuality='high';
const W=1440,H=800,G=650,keys=new Set();
canvas.width=W;canvas.height=H;
const images={},backgroundLoads=[loadCombustion().catch(()=>console.warn('Fire textures unavailable')),loadScenery().catch(()=>console.warn('Foreground art unavailable'))];let assetError=null;
for(const [key,src] of Object.entries({dojo:'dojo',bg:'deck',inside:'command-deck',jungle:'jungle-airfield',swamp:'swamp',desert:'desert',mountain:'mountain',crimson:'crimson-tower',cobrala:'cobra-la-world'})) {const im=new Image();backgroundLoads.push(new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(new Error('Could not load '+src));}));im.src=assetURL(src+'.png');images[key]=im;}
for(let i=0;i<24;i++)images['a'+i]=new Image();
const characterArtworkReady=loadOriginalArtwork().then(actors=>actors.forEach((art,i)=>{images['a'+i]=art;}));
let expandedReady=false;
const expandedArtworkReady=Promise.all([loadExpandedArtwork(),instructorReady,dojoReady,specialArtReady]).then(([actors,instructor])=>{Object.entries(actors).forEach(([i,art])=>images['a'+i]=art);images.a34=instructor.idle;expandedReady=true;});
const gameAudio=new GameAudio(),voices=new BattleVoices();
let scene=null;
let mode='intro',previous=0,time=0,state=null,sound=gameAudio.enabled,lastGrenade=false,mouseFire=false,pendingJump=false,pendingGrenade=false,pendingRoll=false,pendingBoard=false;
let specialKeys=keyboardSpecials,mousePoint=null,mousePreference=null;
const mouseMode=()=>specialKeys===mouseSpecials;
let savedSolo;
try{savedSolo=localStorage.getItem('joe-solo');}catch{}
let selection=ROSTER.some(h=>h.id===savedSolo)?[savedSolo]:readSquad(),draft=[...selection],queuedStage=1,overlayResume=false,pendingSpecials=[],pendingSwitch=-1;
let pendingMelee=null,meleeBuffer=0;
let storage,best=0;
try{storage=window.localStorage;best=Number(storage.getItem('strike-best')||0);}catch{}
try{mousePreference=storage.getItem('joe-steering');}catch{}
if(mousePreference==='mouse')specialKeys=mouseSpecials;
const record=readRecord(storage);
function saveProgress(){try{storage.setItem('iron-serpent-v2',JSON.stringify(record));}catch{}}
$('level').value=record.level;
if(record.next){
  const resume=$('resume-run');
  resume.hidden=false;resume.textContent='CONTINUE  /  '+MISSIONS[record.next].number;
  resume.onclick=()=>chooseSquad(record.next);
}
$('return-play').onclick=()=>pause();
$('break-retry').onclick=retryMission;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&mode==='playing')pause();
});
function tone(...args){gameAudio.tone(...args);}
function setStage(stage,{airborne=false}={}){
 mousePoint=null;
 const s=state,mission=MISSIONS[stage];
 gameAudio.destruction.reset();
 s.shock=null;s.blasts=[];s.blastSerial=0;
 if(s.op&&s.stage!==stage)recordClear(s,record,stage);
 record.next=stage;record.level=$('level').value;saveProgress();
 for(const member of [s,...s.squad]){member.climb=0;member.smokeTime=0;member.smokeCooldown=0;member.specialTime=0;member.specialPending=false;}
 pendingMelee=null;meleeBuffer=0;s.melee=null;s.meleeCooldown=0;s.death=null;s.convoy=null;s.mounted=false;s.vehicle=false;s.smokeClouds=[];s.stage=stage;s.worldWidth=mission.width;s.dir=1;s.x=560;s.y=G;s.ground=G;s.vy=0;s.flipTime=0;s.stars=[];s.starDelay=0;s.rollTime=0;s.rollCooldown=0;s.duck=false;s.air=0;s.invulnerable=false;s.hidden=false;s.transition=0;s.battleCall=false;s.camera=0;s.shots=[];s.bombs=[];
 s.combo=null;s.soloCooldowns=soloMoves.map(()=>0);pendingSpecials=[];s.rushTime=0;s.recoveryTime=0;
 s.scenery=makeScenery(stage,mission.bg,mission.width);
 s.enemies=createEnemies(stage);
 if(s.solo)s.enemies=soloEnemies(s.enemies);
 castEnemies(s.enemies,stage);
 s.encounters=prepareEncounters(s.enemies,stage,s.worldWidth,s.solo?2:4);s.comicImpacts=[];s.impactSerial=0;s.hitCount=0;s.drops=[];s.charges=[];s.comebackCooldown=0;s.rally=0;s.cloak=0;s.recon=0;s.shield=0;s.poison=0;
 for(const loadout of Object.values(s.loadouts)){loadout.ammo.rifle=Math.min(600,loadout.ammo.rifle+60);loadout.specialCooldown=0;}s.encounter=stage===3?createEncounter({airborne}):null;
 s.squad.forEach((mate,i)=>{if(!isAlive(mate))return;Object.assign(mate,{x:s.x-(i+1)*100,y:G,ground:G,vy:0,flipTime:0,starDelay:0,jumpDelay:-1,rollTime:0,rollDelay:-1,duck:false,hidden:false,mounted:false,vehicle:false,melee:null,meleeCooldown:0,death:null});});
 if(stage===DOJO){
  lineUpDojo(s);
  for(const [i,a] of [...s.squad,...s.enemies].entries())a.starDelay=1.2+i*.28;
 }
 relocateRescues(s);s.reviving=null;
 if(airborne&&s.solo&&s.encounter)s.encounter.crewAboard=1;
 s.focus=null;beginOperation(s,record.level);if(mission.convoy)assignVehicles(s);
 if(stage!==1){s.hp=Math.min(HERO_HP,s.hp+20);}
 if(stage===3){s.hp=Math.min(HERO_HP,s.hp+40);s.grenades=3;if(airborne){s.hidden=true;s.squad.forEach(mate=>{mate.hidden=true;});}}
 const game=document.querySelector('.game');game.classList.toggle('convoy',!!mission.convoy);game.classList.toggle('jungle',stage===3);game.classList.toggle('airborne',airborne);
 $('stage').textContent=`STAGE ${mission.number}`;$('zone').textContent=mission.name;$('location').textContent=mission.location;$('location-number').textContent=mission.number;$('objective').textContent=mission.objective;$('boss').style.display=stage===1?'none':'block';
 $('boarding-prompt').classList.remove('compact');$('boarding-prompt').classList.add('hidden');$('board-touch').disabled=true;$('pause').textContent='Ⅱ';setTouchMode(airborne);
 gameAudio.setTrack(airborne?'air':mission.music);
 if(stage===1)radio(mouseMode()?'Mouse to move · WASD specials · G to switch':'WASD or move the mouse to steer · G to switch');
 if(stage===2)radio('COMMAND: Major Bludd is guarding the command center.');
 if(stage===DOJO)radio('DOJO · J punch · K kick · F sword · V throw star · Move + Space to flip');else if(stage>=4)radio('COMMAND: '+mission.objective+'. Collect Cobra weapon drops and watch for special attacks.');
 if(stage===3)radio(airborne?'DUKE: All crew aboard. J: cannons. K: missiles. Shift: flares.':'SCARLETT: Cobra Commander is flying the Rattler! Reach the Tomahawk airfield.');
 updateHud();
 if(mode==='playing')showStory(stage);
}
function start(stage=1,{airborne=false}={}){
 scene=null;voices.stop();voices.last={};document.querySelector('.game').classList.remove('story-active');
 mousePoint=null;keys.clear();mouseFire=false;mouseAlt=false;pendingJump=false;pendingGrenade=false;pendingRoll=false;pendingBoard=false;lastGrenade=false;pendingSpecials=[];pendingSwitch=-1;
 state={padLeader:0,x:180,y:G,ground:G,vy:0,duck:false,rollTime:0,rollCooldown:0,invulnerable:false,dir:1,hp:HERO_HP,grenades:3,stage,camera:0,shots:[],particles:[],bombs:[],enemies:[],kills:0,score:0,fire:0,squadFire:0,damage:0,elapsed:0,transition:0,squad:[{x:80,y:G,ground:G,vy:0,dir:1,stride:1.4,jumpDelay:-1,rollDelay:-1,rollTime:0},{x:-10,y:G,ground:G,vy:0,dir:1,stride:3.6,jumpDelay:-1,rollDelay:-1,rollTime:0}]};
 state.solo=selection.length===1;
 if(state.solo)state.squad=[];
 state.hero=selection[0];state.squad.forEach((mate,i)=>{mate.hero=selection[i+1];mate.hp=HERO_HP;mate.damage=0;});state.loadouts=Object.fromEntries(selection.map(id=>[id,newLoadout()]));state.dropSerial=0;state.pickups=0;state.shotsFired=0;
 mode='playing';document.querySelector('.game').classList.add('playing');
 for(const id of ['result','modal','campaign-modal','squad-modal','music-modal','story'])$(id).classList.add('hidden');
 refreshSquadUI();setStage(stage,{airborne});gameAudio.start(airborne?'air':MISSIONS[stage].music);refreshSound();canvas.focus();tone(330,.2,'triangle',.05);
}
function retryMission(){const stage=state?.stage||1,airborne=mode==='lost'&&stage===3&&['flight','defeat','launching'].includes(state.encounter?.phase);start(stage,{airborne});}
function setTouchMode(air){
 document.querySelector('.game').classList.toggle('airborne',air);document.querySelector('.game').classList.toggle('driving',!!state?.mounted&&!air);
 const roll=document.querySelector('[data-key="Shift"]'),missile=document.querySelector('[data-key="k"]');
 const drive=!!state?.mounted&&!air;document.querySelector('[data-key="c"]').textContent=air?'DIVE':'DUCK';document.querySelector('[data-key=" "]').textContent=air?'CLIMB':'JUMP';roll.textContent=air?'FLARES':drive?'BOOST':'ROLL';roll.setAttribute('aria-label',air?'Deploy flares':drive?'Vehicle boost':'Combat roll');missile.textContent=air?'MISSILE':drive?'ROCKET':'GRENADE';missile.setAttribute('aria-label',air?'Fire missile':drive?'Fire vehicle rocket':'Grenade');
 $('board-touch').textContent=drive?'EXIT':'BOARD';
 $('board-touch').setAttribute('aria-label',drive?'Exit ground vehicles':state?.convoy?'Board your land vehicles':'Board Tomahawk');
 const dojo=state?.stage===DOJO,blades=!!state&&!air&&bladeKit(state.stage,state);
 const fire=document.querySelector('[data-key="j"]');
 fire.textContent=dojo?'PUNCH':'FIRE';fire.setAttribute('aria-label',dojo?'Punch':'Fire');
 if(dojo){missile.textContent='KICK';missile.setAttribute('aria-label','Kick');}
 for(const [key,label] of [['f',blades?'Sword':'Punch'],['v',blades?'Star':'Kick']]){
  const button=document.querySelector('[data-key="'+key+'"]');
  button.textContent=label.toUpperCase();
  button.setAttribute('aria-label',label==='Star'?'Throw ninja star':label);
 }
 for(const button of document.querySelectorAll('.action-pad [data-key]')){
  const key=button.dataset.key;
  button.dataset.bind=key==='Shift'?'L':key===' '?'Space':key.toUpperCase();
 }
 showGuide(state,air,mouseMode());
}
function updateHud(){
 if(!state)return;const s=state,enc=s.encounter,air=enc&&['launching','flight','victory','defeat'].includes(enc.phase);
 const hp=air?enc.craft.hp:s.hp,max=air?enc.craft.max:HERO_HP;
 const vehicle=s.mounted?VEHICLES[s.loadouts[s.hero].vehicleType]:null,armor=s.loadouts[s.hero].vehicleHP;
 $('hp').textContent='+ '+Math.ceil(vehicle?armor:hp);$('health').style.width=(vehicle?armor/vehicle.max:hp/max)*100+'%';$('pilot-name').textContent=air?'TOMAHAWK':vehicle?hero(s.hero).name.toUpperCase()+' / '+vehicle.name:hero(s.hero).name.toUpperCase();const loadout=s.loadouts[s.hero];$('weapon-name').textContent=s.stage===DOJO?'HAND-TO-HAND':air?'20MM CANNON':vehicle?vehicle.name+' CANNONS':WEAPONS[loadout.weapon].name;document.querySelector('.ammo>b').textContent=s.stage===DOJO?'':air||vehicle?'∞':loadout.ammo[loadout.weapon];
 const o=s.op;
 if(o){
  const d=s.encounters;
  const write=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v;};
  write('ops-wave',air?'AIR DUEL':d.lock?'WAVE '+d.wave+' / '+d.total:'HOSTILES  '+s.enemies.filter(e=>e.hp>0).length);
  const bonus=s.comebackCooldown>12?'COMEBACK · SHIELD + 2× DMG':s.shield>0?'SHIELD '+Math.ceil(s.shield)+'s':s.rally>0?'2× DAMAGE '+Math.ceil(s.rally)+'s':s.cloak>0?'CLOAK '+Math.ceil(s.cloak)+'s':s.recon>0?(s.solo?'RECON · 1.5× DMG ':'RECON ')+Math.ceil(s.recon)+'s':'';
  write('ops-goal',air?'Evade the Rattler':bonus||'Bonus · '+o.title+'  '+o.count+'/3');
  write('ops-score',(s.elapsed<o.until&&o.chain>1?o.chain+' CHAIN   ':'')+s.score.toLocaleString()+' PTS');
 }
 updateSpecialUI(air);
 syncGuide();
 const rescue=reviveTarget(s),canRescue=mode==='playing'&&!air&&!convoyTransition(s)&&!!rescue;const rb=$('revive-touch');rb.disabled=!canRescue;rb.textContent=rescue?'HOLD TO REVIVE '+hero(rescue.hero).name.toUpperCase():'MOVE NEAR A FALLEN TEAMMATE';rb.classList.toggle('hidden',!s.squad.some(a=>!isAlive(a)&&a.rescue)||!!air);$('revive-status').textContent=canRescue?(s.reviving?'REVIVING '+hero(rescue.hero).name.toUpperCase()+' · '+Math.round(rescue.rescue.progress/2*100)+'%':'HOLD H NEAR '+hero(rescue.hero).name.toUpperCase()+' TO REVIVE'):s.squad.some(a=>!isAlive(a))?'FALLEN TEAMMATE · FIND THEIR RESCUE BEACON':'';
 if(s.convoy){
  const c=s.convoy,crew=livingCrew(s),driving=c.phase==='driving';
  const prompt=$('boarding-prompt'),available=driving||canBoardConvoy(s);
  prompt.classList.toggle('hidden',!available);
  prompt.classList.toggle('compact',!!c.deployed);
  $('board-touch').disabled=!available;
  if(available){
   const names=crew.map(a=>hero(a.hero).name.toUpperCase()).join(' + ');
   const action=driving?'EXIT':c.deployed?'BOARD':'BOARD '+crew.map(a=>VEHICLES[s.loadouts[a.hero].vehicleType].name).join(' / ');
   const label='<kbd>E</kbd> '+action+' <small>'+names+'</small>';
   if(prompt.innerHTML!==label)prompt.innerHTML=label;
  }
  if(convoyTransition(s)){
   const exiting=c.phase==='exiting',count=exiting?crew.length-c.crewAboard:c.crewAboard;
   const verb=exiting?'EXITING':'BOARDING';
   $('objective').textContent=verb+' VEHICLES · CREW '+count+'/'+crew.length;
   $('stance').textContent=verb;
   $('roll-status').textContent='CREW '+count+'/'+crew.length;
   $('roll-meter').style.width=(100*c.timer/c.duration)+'%';
  }else if(c.deployed){
   $('objective').textContent=s.stage===9?MISSIONS[9].objective:'DESTROY COBRA’S ARMORED CONVOY';
   if(driving){
    $('stance').textContent='DRIVING '+vehicle.name;
    $('roll-status').textContent=c.boostCooldown>0?'BOOST '+c.boostCooldown.toFixed(1)+'s':'SHIFT · BOOST READY';
    $('roll-meter').style.width=(1-c.boostCooldown/3)*100+'%';
   }
  }
 }
 $('grenades').textContent=s.stage===DOJO?'F SWORD · V STAR':air?(enc.craft.missileCooldown>0?`MISSILES ${enc.craft.missileCooldown.toFixed(1)}s`:'MISSILES READY'):s.mounted?(s.convoy.missileCooldown>0?`ROCKETS ${s.convoy.missileCooldown.toFixed(1)}s`:'K · ROCKETS READY'):s.grenades+' GRENADES';
 if(s.stage!==3&&s.stage!==1){const threats=s.enemies.filter(e=>s.stage===DOJO|| (s.stage===7?e.vehicle:e.boss)),alive=threats.filter(e=>e.hp>0);$('boss-name').textContent=s.stage===DOJO?(alive.length?'DOJO · '+alive.length+' REMAINING':'DOJO CLEAR'):s.stage===7?'COBRA ARMORED CONVOY · '+alive.length+' REMAINING':alive.map(e=>e.name).join(' + ')||'COMMANDERS NEUTRALIZED';$('boss-health').style.width=(threats.reduce((a,e)=>a+Math.max(0,e.hp),0)/Math.max(1,threats.reduce((a,e)=>a+e.max,0))*100)+'%';}
 if(s.stage===3){
  $('boss-name').textContent=`COBRA COMMANDER / COBRA RATTLER${air?' · '+enc.rattler.phase:''}`;$('boss-health').style.width=enc.rattler.hp/enc.rattler.max*100+'%';
  $('boarding-prompt').innerHTML='<kbd>E</kbd> BOARD TOMAHAWK <small>'+livingCrew(s).map(a=>hero(a.hero).name.toUpperCase()).join(' + ')+'</small>';const boardable=canBoard(enc,s);$('boarding-prompt').classList.toggle('hidden',!boardable);$('board-touch').disabled=!boardable;
  if(enc.phase==='boarding'){$('objective').textContent=`BOARDING TOMAHAWK · CREW ${enc.crewAboard}/${livingCrew(s).length}`;$('stance').textContent='BOARDING';$('roll-status').textContent=`CREW ${enc.crewAboard}/${livingCrew(s).length}`;}
  if(air){$('objective').textContent=enc.phase==='victory'?'COBRA COMMANDER’S RATTLER DESTROYED':'DEFEAT COBRA COMMANDER’S RATTLER';$('stance').textContent='CREW '+livingCrew(s).length+'/'+livingCrew(s).length+' · '+(enc.craft.lane<580?'REAR AIRSPACE':enc.craft.lane>700?'NEAR AIRSPACE':'MID AIRSPACE');$('roll-status').textContent=enc.craft.flareCooldown>0?`FLARES ${enc.craft.flareCooldown.toFixed(1)}s`:'FLARES READY';$('roll-meter').style.width=(1-enc.craft.flareCooldown/3)*100+'%';document.querySelector('[data-key="Shift"]').textContent=enc.craft.flareCooldown>0?`FLARES ${enc.craft.flareCooldown.toFixed(1)}`:'FLARES';}
 }
}
function consumeSiegeEvents(){
 const enc=state.encounter;
 for(const e of enc.events.splice(0)){
  gameAudio.event(e.type,e.x-state.camera,e.wreck?18:12);
  if(e.type==='explosion'){
   const type=e.wreck;
   const power=type?18:12;
   shakeScreen(state,power);
   if(type)destroyVehicle(type==='rattler'?enc.rattler:enc.craft,type,true);
   else ignite(state,e.x,e.y,e.ground,power);
  }
  if(['rattler-hit','craft-hit','explosion'].includes(e.type)&&!(e.type==='rattler-hit'&&!enc.rattler.hp)&&!(e.type==='craft-hit'&&!enc.craft.hp)){enc.comics??=[];const kind=e.type==='explosion'?'explosion':'metal';if(enc.comics.length<6&&!enc.comics.some(c=>c.kind===kind&&Math.hypot(c.x-e.x,c.y-e.y)<120&&c.life>0))enc.comics.push(newComicImpact(e.x,e.y,kind,++state.impactSerial,e.ground));}
  if(e.type==='craft-hit')gameAudio.reaction(state.hero);
  if(e.type==='gun'||e.type==='enemy-gun')enc.effects.push({x:e.x,y:e.y,ground:e.ground??650,size:e.type==='gun'?19:27,color:e.type==='gun'?'lime':'orange',life:.07,max:.07});
  if(e.type==='takeoff'){setTouchMode(true);gameAudio.setTrack('air');radio('DUKE: All crew aboard. J: heavy cannons. K: missiles. Shift: flares.');}
 }
}
function landSound(x,part,speed){
 gameAudio.destruction.contact(x-state.camera,part,speed);
}
function advanceParticles(dt){
 advanceBlasts(state,dt,gameAudio.enabled?landSound:undefined);
 for(const entity of [state,...state.squad,...state.enemies])tickCombatPose(entity,dt);for(const e of [...state.enemies,...state.squad])if(e.death&&!e.hidden)tickDeath(e,dt);state.comicImpacts=state.comicImpacts.filter(e=>(e.life-=dt)>0);if(state.encounter?.comics)state.encounter.comics=state.encounter.comics.filter(e=>(e.life-=dt)>0);for(const p of state.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=450*dt;p.life-=dt;}state.particles=state.particles.filter(p=>p.life>0);}
function updateSiegeSequence(dt){
 const s=state,enc=s.encounter;
 if(s.solo)for(const i of pendingSpecials){
  if(useFlightMove(enc,i))radio('TOMAHAWK · '+flightMoves[i].name.toUpperCase());
 }
 pendingSpecials=[];pendingSwitch=-1;pendingMelee=null;
 if(enc.phase==='boarding'||enc.phase==='launching'){
  const previousPhase=enc.phase;updateBoarding(enc,s,s.squad,dt);s.invulnerable=true;
  if(enc.phase==='boarding'){s.camera+=(AIRFIELD_X-W/2-s.camera)*Math.min(1,dt*4);enc.launchX=AIRFIELD_X-s.camera;}
  if(enc.phase==='launching'&&previousPhase==='boarding')setTouchMode(true);
  if(enc.phase==='flight'&&previousPhase==='launching')s.camera=0;
 }else{
  updateAirBattle(enc,controls,dt,{fire:controls.has('j')||mouseFire,missile:pendingGrenade||controls.has('k'),flares:pendingRoll});
  if(enc.phase==='defeat')beginPlayerDeath();
  if(enc.phase==='victory'&&enc.destroyTime>2.1){if(!enc.counted){s.kills++;s.score+=6000;enc.counted=true;}setStage(MISSIONS[s.stage].next);return;}
 }
 pendingJump=false;pendingGrenade=false;pendingRoll=false;pendingBoard=false;
 consumeSiegeEvents();advanceParticles(dt);updateHud();
}
function radio(text){$('radio').textContent=text.replace(/^DUKE:/,state?hero(state.hero).name.toUpperCase()+':':'COMMAND:').replace(/^SCARLETT:/,'COMMAND:');}
function showStory(stage,done=null){
 const lines=storyLines(stage,hero(state.hero).name);if(!lines.length){done?.();return;}
 mousePoint=null;keys.clear();mouseFire=false;mouseAlt=false;pendingSpecials=[];pendingBoard=false;pendingJump=false;pendingGrenade=false;pendingRoll=false;
 scene={stage,lines,index:0,done};mode='cutscene';document.querySelector('.game').classList.add('story-active');$('story').classList.remove('hidden');renderStory();
}
function renderStory(){const l=scene.lines[scene.index];canvas.style.objectPosition=l.side==='joe'?'left center':l.side==='cobra'?'center center':'right center';$('story').className='story '+l.side;$('story-chapter').textContent=scene.stage==='victory'?'EPILOGUE · MISSION ACCOMPLISHED':`CHAPTER ${MISSIONS[scene.stage].number} · ${MISSIONS[scene.stage].name}`;$('story-side').textContent=l.side==='joe'?'G.I. JOE · SECURE CHANNEL':l.side==='cobrala'?'COBRA-LA · THE LIVING CITADEL':'COBRA · CLASSIFIED TRANSMISSION';$('story-speaker').textContent=l.speaker;$('story-text').textContent=l.text;$('story-progress').textContent=`${scene.index+1} / ${scene.lines.length}`;$('story-back').textContent=scene.index===0?'❮ MISSIONS':'❮ BACK';$('story-next').textContent=scene.index===scene.lines.length-1?(scene.stage==='victory'?'MISSION COMPLETE ❯':'BEGIN MISSION ❯'):'NEXT ❯';if(gameAudio.enabled)voices.speak(l.text,l.side,{interrupt:true,cry:Object.values(BATTLE_CRIES).includes(l.text)});$('story-next').focus();}
function nextStory(){if(!scene)return;if(scene.index<scene.lines.length-1){scene.index++;renderStory();}else endStory();}
function endStory(){if(!scene)return;const done=scene.done;scene=null;voices.stop();$('story').classList.add('hidden');document.querySelector('.game').classList.remove('story-active');mode='playing';mousePoint=null;keys.clear();mouseFire=false;mouseAlt=false;pendingJump=false;pendingRoll=false;pendingGrenade=false;pendingBoard=false;previous=performance.now();if(done)done();else{if(gameAudio.enabled)voices.cry('joe',state.elapsed);updateHud();
 canvas.focus({preventScroll:true});
 canvas.parentElement.scrollIntoView({block:'nearest',behavior:'instant'});
}}
$('story-next').onclick=nextStory;$('story-skip').onclick=endStory;$('story-back').onclick=()=>{
 if(!scene)return;
 if(scene.index===0){openCampaign();return;}
 scene.index--;
 renderStory();
};
function refreshVoices(){const available=voices.snapshot();$('voices-toggle').textContent='BATTLE VOICES · '+(voices.enabled?'ON':'OFF');$('voices-toggle').setAttribute('aria-pressed',String(voices.enabled));$('voice-status').textContent='Battle cries use local synthesized voice clips. '+(available.voices?'Story dialogue uses your browser’s voice.':'Story dialogue appears as readable subtitles; browser narration plays when a voice is available.');}
$('voices-toggle').onclick=()=>{voices.setEnabled(!voices.enabled);refreshVoices();};$('voice-test').onclick=()=>{if(gameAudio.enabled)voices.test();};refreshVoices();if(typeof speechSynthesis!=='undefined')speechSynthesis.addEventListener('voiceschanged',refreshVoices);
function burst(x,y,color,n=12,ground=state.ground){for(let i=0;i<n;i++)state.particles.push({x,y,ground,vx:(Math.random()-.5)*450,vy:(Math.random()-.7)*400,life:.3+Math.random()*.5,max:.8,color});}
function shoot(x,y,dir,enemy=false,damage=13,lane=state.ground){const bullet={x,y,lane,vy:0,vlane:0,vx:dir*(enemy?470:1250),life:1.8,enemy,damage};state.shots.push(bullet);if(enemy)gameAudio.event('enemy-gun');if(!enemy)burst(x,y,'#ffda6a',3);return bullet;}
function fireOperative(actor,shot){
 const bullet=createGunshot(actor,shot,muzzleHeight(actor));
 state.shots.push(bullet);
 burst(bullet.x,bullet.y,'#ffda6a',3,actor.ground);
 gameAudio.weapon(shot.kind);
}
function destroyVehicle(a,type,air=false){
 const ground=a.ground??a.lane;
 const hover=a.chariot?a.hover||75:0;
 const height=Math.max(0,ground-a.y+hover);
 const width=widths[type]??widths.hiss;
 // Aircraft use their centre as the origin. Ground vehicle positions are
 // the contact point of the wheels, and the chariot hovers above it.
 const y=air?a.y:a.y-hover-65;
 const dir=(a.dir||1)*(['rattler','chariot'].includes(type)?-1:1);
 const vehicle={type,dir,width,travel:a.dir||1,height:air?Math.max(0,height-55):height};
 if(air)ignite(state,a.x,y,ground,18,vehicle);
 else detonate(a.x,y,ground,17,vehicle);
 if(a.transport)destroyVehicle(a.transport,a.transport.type);
}
function detonate(x,y,ground,power=12,vehicle=null){
 shakeScreen(state,power);

 // A rocket can also destroy a vehicle in the same step. Keep one
 // readable caption at the nearer blast and particles at both locations.
 const nearby=state.comicImpacts.find(i=>i.kind==='explosion'&&i.life>i.max-.08&&Math.hypot(i.x-x,i.y-y)<150);
 if(vehicle||!nearby)ignite(state,x,y,ground,power,vehicle);
 if(nearby){
  if(nearby.ground<ground)Object.assign(nearby,{x,y,ground});
  return;
 }
 comicImpact(x,y,'explosion',ground);
 gameAudio.event('explosion',x-state.camera,power);
}
function comicImpact(x,y,kind='hit',ground=state.ground){
 if(state.comicImpacts.length>15)state.comicImpacts.shift();
 const impact=newComicImpact(x,y,kind,++state.impactSerial,ground);
 if(state.stage===DOJO&&kind==='hit'){
  impact.dojo=true;
  impact.y=ground-208;
  impact.life=impact.max=.32;
 }
 state.comicImpacts.push(impact);state.hitCount++;
}

function grenade(){if(state.stage===DOJO||state.grenades<=0)return;state.grenades--;state.bombs.push(throwGrenade(state));tone(280,.08,'triangle');updateHud();}
function bossStage(){state.hp=Math.min(HERO_HP,state.hp+30);setStage(2);tone(180,.5,'sawtooth',.08);}
function finish(win){
 if(mode!=='playing')return;const airLoss=!win&&state.stage===3&&state.encounter?.phase==='defeat';mode=win?'won':'lost';mousePoint=null;keys.clear();mouseFire=false;mouseAlt=false;
 gameAudio.destruction.reset();
 $('result').classList.remove('hidden');$('result-kicker').textContent=win?'CAMPAIGN COMPLETE':airLoss?'TOMAHAWK DOWN':state.solo?'OPERATIVE DOWN':'SQUAD DOWN';$('result-title').textContent=win?'SERPENTOR DEFEATED.':airLoss?'REGROUP. REARM.':'REGROUP. REDEPLOY.';
 if(win){state.score+=2500;recordClear(state,record,null);saveProgress();best=Math.max(best,state.score);try{localStorage.setItem('strike-best',best);}catch{}gameAudio.setTrack('victory');}
 $('result-copy').textContent=win?`Command center destroyed. Cobra Commander’s Rattler and Serpentor’s Air Chariot destroyed. Cobra-La stopped. ${[squadName(state),...state.squad.map(m=>hero(m.hero).name)].join(', ')} ${state.solo?'is':'are'} clear. Score ${state.score.toLocaleString()} · ${Math.floor(state.elapsed)}s · Best ${best.toLocaleString()}`:airLoss?'Retry the aerial battle immediately. Keep moving, fire J and K, and use Shift flares to clear nearby missiles.':`Move between firing lanes, duck, and roll to evade fire. ${state.kills} hostiles neutralized · Score ${state.score.toLocaleString()}`;
 $('restart').textContent=airLoss?'RETRY AIR BATTLE ❯❯':win?'REPLAY MISSION ❯❯':'REDEPLOY ❯❯';
 if(win)tone(180,.8,'triangle',.08);
}
function pause(){if(mode==='playing'){releaseInputs();mode='paused';voices.stop();gameAudio.pause(true);$('pause').textContent='▶';radio('MISSION PAUSED · Press P or ESC to resume');}else if(mode==='paused'){mode='playing';gameAudio.pause(false);$('pause').textContent='Ⅱ';radio('DUKE: Back in the fight.');}}
function squadName(s){return hero(s.hero).name;}
function hurtPlayer(amount,dir=-state.dir){return hurtOperative(state,amount,dir);}
function hurtOperative(a,amount,dir=-a.dir){
 const s=state;if(vanished(a)||!isAlive(a)||(a.damage||0)>0||a.invulnerable||s.shield>0||s.cloak>0)return false;
 amount=Math.max(1,Math.round(amount*levels[s.op.level].incoming*(s.solo?.65:1)));
 if(a.mounted){const l=s.loadouts[a.hero];l.vehicleHP=Math.max(0,l.vehicleHP-amount);if(l.vehicleHP<=0)a.hp=0;}else damageOperative(a,amount);
 a.damage=.3;registerHit(a,dir);comicImpact(a.x,a.y-90,'hit',a.ground);gameAudio.reaction(a.hero,a);shakeScreen(s,1.5);
 if(a.hp<=0){
  if(a.mounted)destroyVehicle(a,s.loadouts[a.hero].vehicleType);
  if(a===s)beginPlayerDeath();else{a.dead=true;a.mounted=false;a.vehicle=false;beginDeath(a);markFallen(a);gameAudio.deathYell(a.hero);radio(hero(a.hero).name.toUpperCase()+': AAAAAH!');refreshSquadUI();}}
 updateHud();return true;
}
function hitEnemy(enemy,damage,x,y,dir=Math.sign(enemy.x-state.x)||state.dir){
 if(enemy.hp<=0||enemy.reserve)return;
 const amount=damage*(state.rally>0?2:state.solo&&state.recon>0?1.5:1);
 const destroyed=(enemy.vehicle||enemy.glider)&&amount>=enemy.hp;
 if(!destroyed&&(state.stage===DOJO||(enemy.hitTime||0)<.16)){comicImpact(x,y,enemy.vehicle?'metal':'hit',enemy.ground);gameAudio.event('impact');}registerHit(enemy,dir);if(!enemy.boss)enemy.stun=Math.max(enemy.stun||0,.12);
 gameAudio.reaction(enemy.sprite===21?'pythona':enemy.sprite===22?'nemesis':enemy.sprite===16?'scarlett':'cobra',enemy);enemy.hp-=amount;burst(x,y,'#ffd58a',9,enemy.ground);
 if(enemy.hp<=0){
  if(enemy.transport)enemy.transport.active=false;
  if(destroyed)destroyVehicle(enemy,enemy.chariot?'chariot':enemy.glider?'glider':enemy.vehicleType||'hiss');
  beginDeath(enemy,{duration:1.35});state.kills++;if(enemy.boss&&gameAudio.enabled)voices.cry('joe',state.elapsed);if(state.stage!==DOJO)state.drops.push(createDrop(enemy,++state.dropSerial,{camera:state.camera,worldWidth:state.worldWidth}));if(state.stage!==DOJO&&shouldDropHealth(enemy,state.dropSerial))state.drops.push(createHealthDrop(enemy,state.dropSerial,{camera:state.camera,worldWidth:state.worldWidth}));award(state,enemy.boss?1500:150);burst(enemy.x,enemy.y-50,'#ffaa44',22,enemy.ground);tone(60,.2,'sawtooth',.05);
  const remaining=state.enemies.filter(e=>e.hp>0).length;
  if(state.stage===DOJO)radio(remaining?'DOJO · '+remaining+' OPPONENTS LEFT':'DOJO CLEAR · COMMAND CENTER AHEAD');
  else radio(enemy.boss?`DUKE: ${enemy.name} is down.`:remaining?`SCARLETT: Hostile down. ${remaining} ${state.stage===3?'jungle hostiles':'perimeter guards'} remaining.`:state.stage===3?'SCARLETT: Airfield clear. Get to the Tomahawk and press E to board.':'SCARLETT: Perimeter cleared. Move right to breach the gate.');
 }
 updateHud();
}
function beginPlayerDeath(){
 const s=state;if(mode!=='playing'||s.death)return;const air=s.stage===3&&s.encounter&&['flight','defeat'].includes(s.encounter.phase);
 if(air){const c=s.encounter.craft;s.x=c.x;s.ground=c.lane??650;s.y=c.y+65;s.camera=0;s.hidden=false;s.encounter.projectiles=[];c.crashVelocity=0;c.crashAngle=0;}
 s.hp=0;s.dead=true;s.mounted=false;s.vehicle=false;beginDeath(s,{air});markFallen(s);mode='dying';mousePoint=null;keys.clear();mouseFire=false;mouseAlt=false;pendingMelee=null;s.shots=[];s.bombs=[];s.invulnerable=true;for(const e of [...s.squad,...s.enemies]){e.run=0;e.melee=null;e.warning=null;}voices.stop();gameAudio.deathYell(s.hero);radio(hero(s.hero).name.toUpperCase()+': AAAAAH!');updateHud();
 if(!air&&nextSurvivor(s)){exchangeLeader(s,nextSurvivor(s));mode='playing';mousePoint=null;keys.clear();s.damage=1;setTouchMode(false);refreshSquadUI();radio(hero(s.hero).name.toUpperCase()+': I have point. Keep fighting!');updateHud();}
}
function updateDeathSequence(dt){
 const s=state,done=tickDeath(s,dt);advanceParticles(dt);advanceShake(s,dt);
 if(s.death.air){const c=s.encounter.craft;c.crashVelocity+=430*dt;c.y=Math.min(c.lane??650,c.y+c.crashVelocity*dt);c.crashAngle=Math.min(1,s.death.time)*.65;c.deathAlpha=s.death.opacity;for(const e of s.encounter.effects)e.life-=dt;s.encounter.effects=s.encounter.effects.filter(e=>e.life>0);}
 updateHud();if(done){
  if(nextSurvivor(s)){
   const air=s.death.air;exchangeLeader(s,nextSurvivor(s));mode='playing';s.damage=1;
   if(air){gameAudio.destruction.reset();s.blasts=[];const health=s.encounter.rattler.hp;s.encounter=createEncounter();s.encounter.incoming=levels[s.op.level].incoming;s.encounter.rattler.max=Math.round(s.encounter.rattler.max*levels[s.op.level].health);s.encounter.rattler.hp=health;s.x=AIRFIELD_X-130;s.ground=650;s.y=650;s.hidden=false;s.camera=Math.max(0,s.x-680);livingCrew(s).forEach((a,i)=>{a.hidden=false;a.invulnerable=false;a.x=s.x-i*100;a.ground=650;a.y=650;a.vy=0;});relocateRescues(s,s.x-30,650);radio('SURVIVING CREW EJECTED · Reach the replacement Tomahawk.');}
   setTouchMode(false);refreshSquadUI();updateHud();
  }else{mode='playing';finish(false);}
 }
}
const dojoHurt=(target,damage,x,y,dir)=>hurtOperative(target,damage,dir);
function stepMelee(actor,dt,enemy=false){
 tickMelee(actor,dt,enemy?livingCrew(state):state.enemies,{
  dojo:state.stage===DOJO,
  launch:(a,hostile,damage)=>state.stars.push(releaseStar(a,hostile,damage)),
  hit:enemy?dojoHurt:hitEnemy,swing:kind=>gameAudio.event(kind)
 });
}
function update(dt){
 const s=state;if(!s)return;
 const dojo=s.stage===DOJO;
 advanceShake(s,dt);
 tickSmoke(s,dt);
 s.elapsed+=dt;
 if(s.convoy&&pendingBoard&&!s.combo&&!s.rushTime&&!convoyTransition(s)){
  if(s.mounted)exitConvoy(s);
  else boardConvoy(s);
  pendingBoard=false;
 }
 if(convoyTransition(s)){
  pendingSpecials=[];pendingSwitch=-1;pendingMelee=null;meleeBuffer=0;
  pendingJump=pendingRoll=pendingGrenade=pendingBoard=false;
  if(updateConvoyBoarding(s,dt)){
   mousePoint=null;
   setTouchMode(false);
   if(s.mounted){
    radio(s.solo?'VAMP · J high cannon · K low rocket · '+specialKeys[3]+' triple salvo · E exit':'ALL CREW MOUNTED · Steer to drive · J cannons · K rockets · Shift boost · E exit');
    voices.cry('joe',s.elapsed);
   }else radio('ON FOOT · Return to a parked vehicle and press E to board.');
  }
  updateHud();return;
 }
 if(!s.battleCall&&s.enemies.some(e=>e.hp>0&&Math.abs(e.x-s.x)<850)){s.battleCall=true;const side=s.stage===8?'cobrala':'cobra';radio(BATTLE_CRIES[side]);voices.cry(side,s.elapsed);}
 for(const loadout of Object.values(s.loadouts))loadout.specialCooldown=Math.max(0,loadout.specialCooldown-dt);
 for(const key of ['comebackCooldown','rally','cloak','recon','shield','poison'])s[key]=Math.max(0,(s[key]||0)-dt);
 for(const member of [s,...s.squad]){member.damage=Math.max(0,(member.damage||0)-dt);advanceSpecial(s,member,dt,{hit:hitEnemy,shot:shoot,effect:burst});}
 if(s.stage===3&&s.encounter.phase!=='foot'){updateSiegeSequence(dt);return;}
 s.fire-=dt;s.squadFire-=dt;
 if(pendingSwitch>=0){switchLeader(pendingSwitch);pendingSwitch=-1;}
 for(const index of pendingSpecials){
  const extra=s.solo&&index>0;
  const a=extra?s:[s,...s.squad][index];
  if(!isAlive(a)||a.flipTime)continue;
  const canRally=comebackReady(s);
  const used=extra?useSoloMove(s,index-1,{launch:()=>{registerShot(s,'launcher');gameAudio.weapon('launcher');}}):s.rushTime||s.combo?false:dojo?(ninja(a)?disappear(s,a):!a.air&&startMelee(a,'kick')):
   !vanished(a)&&(s.mounted?activateVehicleSpecial:activateSpecial)(s,a,{hit:hitEnemy,shot:shoot,effect:burst});
  if(used&&!extra&&bladeAttack(a))a.melee=null;
  if(used&&extra){
   if(s.combo){pendingMelee=null;meleeBuffer=0;}
   radio(soloName(s.hero,index-1,s.mounted).toUpperCase());
   tone(index===1?160:700,.18,'triangle',.04);
  }
  if(used&&tryComeback(s,canRally)){
   radio('COMEBACK · +40 HP · 3s SHIELD · 5s DOUBLE DAMAGE');
   tone(880,.25,'triangle',.05);
  }
 }
 pendingSpecials=[];
 const movement=s.combo?{}:s.mounted?(driveConvoy(s,controls,dt,{boost:pendingRoll}),{jumped:false,rolled:false}):movePlayer(s,controls,dt,{jump:pendingJump||controls.has(' '),roll:pendingRoll});
 pendingJump=false;pendingRoll=false;
 tickSolo(s,dt,hitEnemy,kind=>gameAudio.event(kind));
 const revived=updateRevival(s,controls,dt,{mouseFire});if(revived){refreshSquadUI();radio(hero(s.hero).name.toUpperCase()+': '+hero(revived.hero).name+' is back in the fight!');tone(660,.25,'triangle',.06);}
 // Resolve buffered keys against the current leader after any handoff.
 const unarmed=dojo&&(controls.has('k')||pendingGrenade)?'kick':dojo&&(controls.has('j')||mouseFire)?'punch':null;
 const key=pendingMelee||(!unarmed&&(controls.has('v')?'v':controls.has('f')?'f':null));
 const meleeKind=key?combatKey(s.stage,s,key):unarmed;
 if(meleeKind&&(!bladeKit(s.stage,s)||!s.air)&&!s.specialTime&&!s.reviving&&!s.mounted&&startMelee(s,meleeKind)){
  pendingMelee=null;meleeBuffer=0;
 }else{
  meleeBuffer=Math.max(0,meleeBuffer-dt);if(meleeBuffer<=0)pendingMelee=null;
 }
 if(!dojo){
  if(!s.combo)stepMelee(s,dt);
  for(const mate of s.squad)stepMelee(mate,dt);
 }
 if(movement.jumped){s.squad.forEach((mate,i)=>mate.jumpDelay=.12+i*.12);tone(230,.09,'triangle',.025);}
 if(movement.rolled){s.squad.forEach((mate,i)=>mate.rollDelay=.08+i*.1);tone(100,.2,'triangle',.04);}
 const encounterEvent=updateEncounters(s,dt,W);if(encounterEvent==='reinforce')radio('DOJO · NINJA REINFORCEMENTS!');if(encounterEvent==='ambush')radio('AMBUSH! · COBRA APPROACHING FROM BOTH SIDES');if(encounterEvent==='clear')radio('AREA CLEAR · GO RIGHT →');if(encounterEvent==='boss')radio('AMBUSH CLEARED · DEFEAT THE COMMANDERS');
 const facingTargets=s.enemies.filter(e=>e.hp>0&&!e.reserve);if(s.stage===3)facingTargets.push({x:RATTLER_WORLD_X,y:650,ground:650,hp:s.encounter.rattler.hp});
 if(s.focus&&!focusCandidates(s).includes(s.focus))s.focus=null;
 if(s.focus)facingTargets.splice(0,facingTargets.length,s.focus);
 if(!s.combo)faceEnemy(s,facingTargets);
 const rivals=dojo?s.squad.map(mate=>nearestTarget(mate,facingTargets)):null;
 if(!s.mounted)moveSquad(s,dt,rivals);for(const mate of s.squad)if(isAlive(mate))faceEnemy(mate,facingTargets);
 if(!dojo&&!vanished(s)&&(controls.has('j')||mouseFire)&&s.fire<=0&&(!s.specialTime||s.mounted)&&!s.reviving&&!isRolling(s)&&!s.flipTime&&!s.melee){
  if(s.mounted){const v=VEHICLES[s.loadouts[s.hero].vehicleType];s.shots.push(vehicleShot(s,s));registerShot(s,'minigun');gameAudio.weapon(v.name==='MOBAT'?'launcher':'minigun');s.fire=v.interval;s.shotsFired++;}else{const shot=spendRound(s.loadouts[s.hero]);if(shot){fireOperative(s,shot);s.fire=shot.interval*(s.duck?1.2:1);s.shotsFired++;}else{s.fire=.3;radio(s.solo?'OUT OF AMMO · Collect supplies or use your specials.':'OUT OF AMMO · Collect Cobra drops, use specials or switch operative.');}}
 }
 if(!dojo&&!s.combo&&!bladeAttack(s)&&!vanished(s)&&(pendingGrenade||(controls.has('k')&&!lastGrenade))&&!isRolling(s)&&!s.flipTime){if(s.mounted){if(s.convoy.missileCooldown<=0){s.shots.push(vehicleShot(s,s,true));s.convoy.missileCooldown=1.2;registerShot(s,'launcher');gameAudio.weapon('launcher');}}else grenade();}
 pendingGrenade=false;lastGrenade=controls.has('k');
 const alive=s.enemies.filter(e=>e.hp>0&&!e.reserve);
 if(s.squadFire<=0){
  for(const [i,mate] of s.squad.entries()){
   if(vanished(mate)||!isAlive(mate)||mate.hidden||(mate.specialTime&&!mate.mounted)||isRolling(mate)||mate.flipTime||mate.melee)continue;
   const target=(s.focus?[s.focus]:alive).filter(e=>Math.abs(e.ground-mate.ground)<(e.vehicle||e.glider?38:25)&&Math.abs(e.x-mate.x)<1100).sort((a,b)=>Math.abs(a.x-mate.x)-Math.abs(b.x-mate.x))[0];
   if(dojo){
    if(target&&!vanished(target)&&!mate.air){
     dojoAttack(mate,target);
    }
    continue;
   }
   if(target&&!vanished(target)){
    const dir=target.x<mate.x?-1:1;mate.dir=dir;
    if(supportBlade(mate,target))continue;
    if(!mate.mounted&&Math.abs(target.x-mate.x)<140&&Math.abs(target.y-mate.y)<100){startMelee(mate,(mate.meleeCounts?.punch||0)>(mate.meleeCounts?.kick||0)?'kick':'punch');continue;}
    if(mate.mounted){s.shots.push({...vehicleShot(s,mate),damage:VEHICLES[s.loadouts[mate.hero].vehicleType].damage*.75});registerShot(mate,'minigun');continue;}const shot=spendRound(s.loadouts[mate.hero]);if(shot){fireOperative(mate,{...shot,damage:shot.damage*.6});}}
  }
  s.squadFire=.43;
 }
 for(const enemy of alive){
  if(vanished(enemy))continue;const target=nearestTarget(enemy,livingCrew(s));if(!target){
   // A disappearing ninja must not freeze an airborne opponent mid-flip.
   if(dojo)settleFighter(enemy,dt);
   continue;
  }
  if(!enemy.entering&&Math.abs(enemy.x-target.x)>1500)continue;
  enemy.stun=Math.max(0,(enemy.stun||0)-dt);enemy.cloak=Math.max(0,(enemy.cloak||0)-dt);
  const enemyScreen=projectPoint(enemy.x,enemy.y,enemy.ground,s.camera),onScreen=enemyScreen.x> -100&&enemyScreen.x<W+100;
  if(onScreen&&!dojo&&!enemy.stun)updateBossSpecial(enemy,{...s,x:target.x,y:target.y,ground:target.ground},dt,{shot:shoot,warn:radio,venom:duration=>target.poison=duration,hurt:(amount)=>hurtOperative(target,amount,enemy.dir)});
  updateEnemyMotion(enemy,target,dt,s.worldWidth);
  trackTarget(enemy,target);
  if(enemy.transport)syncTransport(enemy);
  if(!dojo&&!enemy.stun){
   enemyMelee(enemy,target);
   stepMelee(enemy,dt,true);
   if(mode==='dying')return;
  }
  if(enemy.stun>0)continue;
  enemy.fire-=dt*(s.recon>0?.35:1);
  if(!dojo&&onScreen&&!enemy.melee&&![21,22].includes(enemy.sprite)&&!enemy.entering&&!enemy.flipTime&&s.cloak<=0&&enemy.fire<=0&&Math.abs(enemy.x-target.x)<1000&&Math.abs(enemy.ground-target.ground)<150){
   const dir=target.x<enemy.x?-1:1;enemy.dir=dir;registerShot(enemy,enemy.rocketVehicle?'launcher':enemy.vehicle||enemy.chariot?'heavy':'rifle');enemy.vehicleMuzzle=VEHICLES[enemy.vehicleType]?.muzzle;const muzzle=gunMuzzle(enemy,enemy.vehicle?'minigun':'rifle',enemy.glider?55:enemy.vehicle?(VEHICLES[enemy.vehicleType]?.height??125):muzzleHeight(enemy));shoot(muzzle.x,muzzle.y,dir,true,enemy.vehicle?10:enemy.boss?9:enemy.damage||6,enemy.ground);
   if(enemy.vehicle&&enemy.rocketVehicle){const round=s.shots.at(-1);round.rocket=true;round.damage=18;round.vx=dir*580;gameAudio.weapon('launcher');}enemy.fire=enemy.vehicle?1.35:enemy.boss?(enemy.sprite===3?.65:.48):(enemy.fireInterval||1.5)+Math.random()*.5;
  }
 }
 if(dojo){
  // Sample contact after everyone has moved and before applying damage.
  separateDojo(s);
  for(const a of livingCrew(s)){
   if(!a.combo)stepMelee(a,dt);
  }
  for(const e of alive){
   if(e.hp<=0||vanished(e))continue;
   const rival=nearestTarget(e,livingCrew(s));
   if(rival&&!e.air)enemyMelee(e,rival,true);
   stepMelee(e,dt,true);
   if(mode==='dying')return;
  }
 }
 if(s.stars.length){
  s.stars=s.stars.filter(star=>mode==='playing'&&advanceStar(star,dt,
   star.enemy?livingCrew(s):alive,s.worldWidth,star.enemy?dojoHurt:hitEnemy));
  if(mode==='dying')return;
 }
 for(const bullet of s.shots){
  advanceProjectile(bullet,dt);
  if(bullet.grenade&&(bullet.life<=0||bullet.y>=bullet.lane-8)){
   bullet.life=0;for(const target of alive)if(target.hp>0&&Math.abs(target.y-60-bullet.y)<190&&withinBlast(target,bullet.x,bullet.lane,180,110))hitEnemy(target,bullet.damage,bullet.x,bullet.y);detonate(bullet.x,bullet.y,bullet.lane);continue;
  }
  if(bullet.enemy){
   for(const member of livingCrew(s))if(!member.hidden&&bullet.life>0&&bulletHits(member,bullet,29,member.mounted?s.loadouts[member.hero].vehicleType:undefined)){
    if(hurtOperative(member,bullet.damage,Math.sign(bullet.vx))){if(bullet.poison)member.poison=4;bullet.life=0;if(bullet.rocket)detonate(bullet.x,bullet.y,bullet.lane);burst(member.x,bullet.y,'#e3e6bd',5,member.ground);break;}
   }
  }else{
   for(const enemy of alive){
    if(bullet.life>0&&enemy.hp>0&&!bullet.struck?.has(enemy)&&bulletHits(enemy,bullet,37)){
     if(bullet.struck){
      bullet.struck.add(enemy);
      hitEnemy(enemy,bullet.damage,bullet.x,bullet.y,Math.sign(bullet.vx));
      continue;
     }
     bullet.life=0;
     if(bullet.weapon==='order')enemy.stun=Math.max(enemy.stun||0,3);
     if(bullet.rocket||bullet.grenade||bullet.blastRadius){
      for(const target of alive)if(target.hp>0&&Math.abs((target.y-60)-bullet.y)<190&&withinBlast(target,bullet.x,bullet.lane,bullet.blastRadius||180,110))hitEnemy(target,bullet.damage,bullet.x,bullet.y);
      detonate(bullet.x,bullet.y,bullet.lane);
     }else hitEnemy(enemy,bullet.damage,bullet.x,bullet.y,Math.sign(bullet.vx));
     break;
    }
   }
  }
 }
 s.shots=s.shots.filter(b=>b.life>0);
 for(const bomb of s.bombs){
  const bounces=bomb.bounces;
  advanceGrenade(bomb,dt);
  if(gameAudio.enabled&&bomb.bounces>bounces)landSound(bomb.x,{size:.42,index:3},Math.abs(bomb.vy)*2);
  if(bomb.life<=0){
   detonate(bomb.x,bomb.y-35,bomb.lane,14);
   for(const enemy of alive)if(enemy.hp>0&&withinBlast(enemy,bomb.x,bomb.lane,330,150))hitEnemy(enemy,230,enemy.x,enemy.y-45);
  }
 }
 s.bombs=s.bombs.filter(b=>b.life>0);
 if(capture(s,dt)){tone(740,.14,'triangle',.05);radio(dojo?'DOJO SEAL '+s.op.count+'/3':s.op.title.toUpperCase()+' '+s.op.count+'/3 · AMMO +30 · COOLDOWNS −5s');}
 updateFieldItems(dt);
 advanceParticles(dt);
 const camera=s.encounters?.lock?s.encounters.lock.left:Math.max(0,Math.min(s.worldWidth-W+(s.stage===3?160:0),s.x-680));s.camera+=(camera-s.camera)*Math.min(1,dt*5);
 for(const member of livingCrew(s)){const margin=member.mounted?VEHICLES[s.loadouts[member.hero].vehicleType].width*depthScale(member.ground)/2+20:100,bounds=viewBounds(member.ground,s.camera,W,margin);member.x=Math.max(Math.max(100,bounds.left),Math.min(Math.min(s.worldWidth-100,bounds.right),member.x));}
 if(s.stage===1&&s.x>3000){if(s.enemies.some(e=>e.hp>0))radio('SCARLETT: Clear the remaining guards before breaching.');else setStage(MISSIONS[s.stage].next);}
 if(s.stage!==1&&s.stage!==3&&s.enemies.every(e=>e.hp<=0)){s.transition+=dt;if(s.transition>1.5){if(MISSIONS[s.stage].next)setStage(MISSIONS[s.stage].next);else if(!s.finale){s.finale=true;showStory('victory',()=>finish(true));}tone(330,.3,'triangle',.05);}}
 if(s.stage===1&&s.x>1500)$('zone').textContent='FORTRESS GATE';
 if(s.stage===3){
  const damage=updateGroundSiege(s.encounter,s,dt);if(damage)hurtPlayer(damage);
  if(pendingBoard&&!s.combo){if(beginBoarding(s.encounter,s,s.squad,s.camera)){s.shots=[];s.bombs=[];s.invulnerable=true;}else radio('SCARLETT: Get close to the Tomahawk boarding door, then press E.');}
  consumeSiegeEvents();updateHud();
 }
 pendingBoard=false;
 if(!s.mounted&&(s.stage!==3||s.encounter.phase==='foot')){$('stance').textContent=isRolling(s)?'COMBAT ROLL':s.duck?'CROUCHED':s.flipTime?'FLIP':s.air>1?'AIRBORNE':s.combo?s.combo.name.toUpperCase():'READY';
 $('roll-status').textContent=s.rollCooldown>0?`ROLL ${s.rollCooldown.toFixed(1)}s`:'ROLL READY';
 $('roll-meter').style.width=`${Math.max(0,1-s.rollCooldown/ROLL_COOLDOWN)*100}%`;}
}
function actor(i,x,y,height=160,dir=1,bob=0,flash=false,motion=null){const pose=sampleActor(i,motion||{});drawCharacter(ctx,images['a'+i],i,x,y+(motion?0:bob),height,dir,motion?{...motion,pose,clock:time*2}:{pose,clock:time*2},flash);}
function drawGroundActor(member,c){const s=state;
 const e=member.entity,point=projectPoint(e.x,e.y,e.ground,c),x=point.x;if(e.hidden||vanished(e))return;const cull=e.vehicleType==='asp'?650:320;if(x<-cull||x>W+cull)return;
 const scale=depthScale(e.ground),height=e.chariot?(e.hover||75)+232:e.vehicle?(hullHeights[e.vehicleType]??characterHeight(e)):characterHeight(e);
 if(member.enemy&&e.death&&(e.vehicle||e.glider))return;
 if(convoyTransition(s)&&s.convoy.entries[e.hero]&&!e.mounted){
  const mount=s.convoy.entries[e.hero].progress;
  if(mount>0)drawLandVehicle(ctx,x,point.y,{type:s.loadouts[e.hero].vehicleType,crewHero:e.hero,mount,time,scale,dir:e.dir,wheelTravel:e.wheelTravel||0});
  else{
   ctx.save();ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(x,point.y,40,6,0,0,Math.PI*2);ctx.fill();ctx.restore();
   if(!drawCartoon(ctx,member.sprite,x,point.y,height,member.dir,e,s.stage,time))drawFieldPose(ctx,null,x,point.y,height,member.dir,e,false,true);
  }
  return;
 }
 ctx.save();if(e.cloak>0)ctx.globalAlpha=.22;if(!member.enemy&&s.cloak>0)ctx.globalAlpha=.45;
 if(e.recoveryTime>0){ctx.save();ctx.translate(x,point.y-height*.7);crosses(ctx,1-e.recoveryTime/1.2);ctx.restore();}
 if(!e.hero&&!cobraJoints[e.sprite]&&!e.vehicle&&!e.mounted&&!e.glider&&!e.death&&!e.rollTime&&!e.flipTime&&!e.melee&&!e.specialTime&&!e.duck&&!e.air){
  // Plant the feet and shift the shoulders forward in the facing direction.
  const lean=member.dir*((e.run>.03?.09:.12)+.009*Math.sin(time*3));
  ctx.transform(1,0,-lean,1,lean*point.y,0);
 }
 const cartoon=!e.vehicle&&!e.glider&&!e.chariot&&!e.mounted&&drawCartoon(ctx,member.sprite,x,point.y,height,member.dir,e,s.stage,time);
 if(!cartoon&&(s.stage===DOJO||bladeAttack(e)||bladeGuard(e))){drawFighter(ctx,e,member.sprite,x,point.y,height,member.dir);ctx.restore();return;}
 // The wheels stay planted as the suspension rocks back under the gun.
 const vehicleKick=(e.vehicle||e.mounted)?recoilPose(e).kick:0;
 if(vehicleKick&&!e.chariot){
  const shear=member.dir*vehicleKick*.043;
  ctx.transform(1,0,shear,1,-point.y*shear,0);
 }
 const raider=drawRaidVehicle(ctx,e,x,point.y,s.stage,time);
 if(!raider){
 if(e.mounted)drawLandVehicle(ctx,x,point.y,{scale,type:s.loadouts[e.hero].vehicleType,dir:member.dir,time,wheelTravel:e.wheelTravel||0,moving:e.run>.03,crewHero:e.hero,muzzle:e.muzzleTime>0,launcher:e.firingWeapon==='launcher',flash:e.hitTime>.16,label:convoyTransition(s)?'':hero(e.hero).name.toUpperCase()+' · '+VEHICLES[s.loadouts[e.hero].vehicleType].name});else if(e.glider)drawGlider(ctx,e,c,time);else if(e.chariot)drawChariot(ctx,e,c,time);else if(e.vehicleType==='asp')drawTowRig(ctx,x,point.y,{scale,dir:member.dir,time,wheelTravel:e.wheelTravel||0,moving:e.run>.03,muzzle:e.muzzleTime>0,active:!e.death});else if(e.vehicleType&&e.vehicleType!=='hiss')drawLandVehicle(ctx,x,point.y,{scale,type:e.vehicleType,dir:member.dir,time,wheelTravel:e.wheelTravel||0,moving:e.run>.03,crewHero:e.death?false:e.operator||null,muzzle:e.muzzleTime>0});else if(e.vehicle)drawHiss(ctx,x,point.y,{width:widths.hiss*scale,dir:member.dir,time,wheelTravel:e.wheelTravel||0,moving:(e.run||0)>.03});else if(!cartoon)actor(member.sprite,x,point.y,height,member.dir,0,member.flash,{...e,worldGround:e.ground,ground:projectGround(e.ground),depthScale:scale});
 }
 ctx.restore();
 if(e.mounted&&e.specialTime>0&&!e.death)drawVehicleSpecial(ctx,e,x,point.y,scale);
 if(e.rush||e.tentacleTime>0)drawOrganicAttack(ctx,e,c);
 if(e.warning){const warning=projectPoint(e.warning.x,e.warning.lane,e.warning.lane,c);ctx.strokeStyle='#ff6754';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.strokeRect(warning.x-110*warning.scale,warning.y-30*warning.scale,220*warning.scale,60*warning.scale);ctx.setLineDash([]);ctx.fillStyle='#ffab8c';ctx.font='800 17px "Barlow Condensed"';ctx.textAlign='center';ctx.fillText(e.warning.name,warning.x,warning.y-45*warning.scale);}
 // Match the hit reaction on the rifle, its attachments and its flash.
 ctx.save();
 if(!e.vehicle&&!e.glider&&!e.mounted&&e.hitTime>0){
  const hit=hitPose(e,scale);ctx.translate(hit.x,hit.y);
 }
 if(!member.enemy&&!e.mounted&&!e.rollTime&&!e.specialTime&&!e.melee&&!e.death&&s.loadouts[e.hero].weapon!=='rifle')drawHeldWeapon(ctx,e,c);
 if(e.muzzleTime>0&&!e.flipTime&&!e.rollTime&&!e.specialTime&&!e.melee&&!e.death&&!e.mounted&&!e.chariot&&(!e.vehicle||e.vehicleType==='hiss'||!e.vehicleType)){
  const kind=member.enemy&&!e.vehicle?'rifle':e.firingWeapon||'rifle',socket=weaponSocket(e),angle=socket?.angle??aimPose(e).angle;
  const gunHeight=e.glider?55:e.vehicle?(VEHICLES[e.vehicleType]?.height??125):muzzleHeight(e);
  const worldMuzzle=gunMuzzle({...e,dir:member.dir},kind,gunHeight,socket);
  const muzzle=projectPoint(worldMuzzle.x,worldMuzzle.y,e.ground,c);
  drawFlame(ctx,muzzle.x,muzzle.y,member.dir,kind,time,scale,angle);
  if(kind==='launcher'){
   drawFlame(ctx,muzzle.x-member.dir*120*scale*Math.cos(angle),muzzle.y-120*scale*Math.sin(angle),member.dir,'launcher',time,scale,angle);
  }
 }
 ctx.restore();
 if(member.enemy&&!e.death){
  ctx.fillStyle='#152014';ctx.fillRect(x-32,point.y-height-12,64,4);ctx.fillStyle=e.boss?'#f47553':'#e7bc69';ctx.fillRect(x-32,point.y-height-12,64*e.hp/e.max,4);
  if(e.boss||e.vehicle||e.elite||e.glider){ctx.font='700 13px "Barlow Condensed"';ctx.textAlign='center';ctx.fillStyle='#efebd9';ctx.fillText(e.name,x,point.y-height-22);}
 }
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const overlays=document.querySelectorAll('.game .hud,.game #ops-strip');
function applyCameraKick(){
 const active=mode==='playing'||mode==='dying';
 const {x,y,zoom}=cameraKick(active&&state?.shock,reducedMotion.matches);
 if(zoom!==1){
  ctx.translate(W/2+x,H/2+y);ctx.scale(zoom,zoom);ctx.translate(-W/2,-H/2);
 }
 // Move the status display with the battlefield, keeping touch inputs fixed.
 const shift=zoom===1?'':(x*.5).toFixed(2)+'px '+(y*.5).toFixed(2)+'px';
 for(const el of overlays)if(el.style.translate!==shift)el.style.translate=shift;
}
function draw(){ctx.clearRect(0,0,W,H);ctx.save();applyCameraKick();const interior=state?.stage===2;const jungle=state?.stage===3;const air=jungle&&['launching','flight','victory','defeat'].includes(state.encounter.phase);const bg=images[state?MISSIONS[state.stage].bg:'bg'];if(bg.complete&&bg.naturalWidth){const camera=air?0:state?.camera||0;if(state?.stage===DOJO)drawDojo(ctx,bg,W,H);else if(state?.encounter?.phase==='launching'){
 const t=state.encounter.pullback;
 drawWorldBackground(ctx,bg,state.camera);
 ctx.save();ctx.globalAlpha=t;drawWorldBackground(ctx,bg,0,{flight:true});ctx.restore();
}else drawWorldBackground(ctx,bg,camera,{flight:air,title:mode==='intro',organic:state&&MISSIONS[state.stage].bg==='cobrala'});}else{ctx.fillStyle='#182218';ctx.fillRect(0,0,W,H);}
if(mode==='cutscene'&&scene){drawStoryPanel(ctx,scene.lines[scene.index],time);}
else if(mode==='intro'){cover(ctx,selection.map(id=>images['a'+hero(id).sprite]),time);}
else if(air){drawAirBattle(ctx,state.encounter,time,livingCrew(state).map(e=>e.hero),state.blasts);if(state.death)drawGroundActor({sprite:hero(state.hero).sprite,entity:state,dir:state.dir},0);}
else if(state){const s=state,c=s.camera;
if(s.stage===3&&s.encounter.phase==='foot'){const jet=approachPose(s.encounter.time),point=projectPoint(jet.x,jet.y,jet.lane,c);
 drawRattler(ctx,point.x+5*recoilPose(s.encounter.rattler).kick,point.y,{width:widths.rattler,time,hp:1});}

if(s.stage===6)drawWinterConvoy(ctx,c,time);
const cast=[{sprite:hero(s.hero).sprite,entity:s,dir:s.dir,flash:s.damage>.05},...s.squad.map(mate=>({sprite:hero(mate.hero).sprite,entity:mate,dir:mate.dir})),...s.enemies.filter(e=>!e.reserve&&(e.hp>0||e.death&&!e.hidden)).map(e=>({sprite:e.sprite,entity:e,dir:e.dir||1,enemy:true}))];


if(s.convoy&&s.convoy.phase!=='driving'){
 for(const a of [s,...s.squad]){
  const {vehicleType,vehicleHP,bay}=s.loadouts[a.hero];
  if(a.mounted||s.convoy.entries?.[a.hero]?.progress>0||vehicleHP<=0)continue;
  if(!isAlive(a)&&!s.convoy.spots?.[bay])continue;
  const spot=vehicleSpot(s,a);
  const label=convoyTransition(s)||!isAlive(a)?'':hero(a.hero).name.toUpperCase()+' · E TO BOARD';
  drawLandVehicle(ctx,spot.x-c,projectGround(spot.lane),{type:vehicleType,time,crewHero:false,dir:spot.dir,wheelTravel:spot.wheelTravel,label});
 }
}
if(s.stage===3){
 const x=AIRFIELD_X-c;
 drawRotorWash(ctx,x,650,parkedWidth,time,1);
 drawCraft(ctx,x,parkedY,{width:parkedWidth,time,steps:1,crew:livingCrew(s).slice(0,s.encounter.crewAboard).map(e=>e.hero)});
 if(s.encounter.phase==='foot'){ctx.font='800 21px "Barlow Condensed"';ctx.textAlign='center';ctx.strokeStyle='#111b14';ctx.lineWidth=5;ctx.strokeText('TOMAHAWK · BOARD WITH E',x,155);ctx.fillStyle='#b4fa36';ctx.fillText('TOMAHAWK · BOARD WITH E',x,155);}
}
const layers=cast.map(member=>({lane:member.entity.ground,order:(s.stage===DOJO&&member.entity.melee)||bladeAttack(member.entity)?3:2,draw:()=>drawGroundActor(member,c)}));

addDestruction(ctx,layers,s.blasts,c,cast);
addScenery(ctx,layers,s.scenery,s,cast,MISSIONS[s.stage].bg,time);
for(const cloud of s.smokeClouds)layers.push({lane:cloud.ground,order:5,draw:()=>drawSmoke(ctx,cloud,c)});
for(const p of s.op.points)layers.push({lane:p.ground,order:1,draw:()=>fieldMarker(ctx,s,p,time)});
for(const enemy of s.enemies)if(enemy.chariot&&!enemy.reserve&&enemy.hp>0)layers.push({lane:enemy.ground,order:0,draw:()=>drawHoverGroundWash(ctx,enemy,c,time)});
for(const mate of s.squad)if(mate.rescue&&!isAlive(mate))layers.push({lane:mate.rescue.ground,order:4,draw:()=>drawRescueBeacon(ctx,mate.rescue,hero(mate.hero).name,c,time)});
for(const drop of s.drops)layers.push({lane:drop.ground,order:1,draw:()=>drawWorldPickup(ctx,drop,pickupSprites,c,time)});
for(const star of s.stars)layers.push({lane:star.lane,order:4,draw:()=>drawStarFlight(ctx,star,c)});
for(const bullet of s.shots)layers.push({lane:bullet.lane,order:3,draw:()=>drawCartoonShot(ctx,bullet,c)||drawWorldBullet(ctx,bullet,c)});
for(const bomb of s.bombs)layers.push({lane:bomb.lane,order:3,draw:()=>drawWorldBomb(ctx,bomb,c)});
for(const particle of s.particles)layers.push({lane:particle.ground??650,order:4,draw:()=>drawWorldParticle(ctx,particle,c)});
for(const charge of s.charges)layers.push({lane:charge.ground,order:0,draw:()=>drawWorldCharge(ctx,charge,c)});

for(const impact of [...s.comicImpacts,...(s.encounter?.comics||[])])layers.push({lane:impact.kind==='explosion'?800:impact.ground??650,order:5,draw:()=>drawComicImpacts(ctx,[impact],c)});
for(const bullet of s.encounter?.projectiles||[])layers.push({lane:bullet.lane??650,order:3,draw:()=>drawSiegeProjectiles(ctx,{projectiles:[bullet],effects:[]},c,true)});
for(const effect of s.encounter?.effects||[])layers.push({lane:effect.ground??650,order:4,draw:()=>drawSiegeProjectiles(ctx,{projectiles:[],effects:[effect]},c,true)});
for(const layer of depthOrder(layers))layer.draw();if(s.encounter?.phase!=='boarding'){holdProgress(ctx,s);radar(ctx,s);}
 if(s.focus?.hp>0&&s.encounter?.phase!=='boarding'){
   const e=s.focus,p=projectPoint(e.x,e.y-(e.glider?55:e.chariot?e.hover+50:90),e.ground,c);
   ctx.save();ctx.translate(p.x,p.y);ctx.strokeStyle='#ffcf63';ctx.lineWidth=3;ctx.shadowColor='black';ctx.shadowBlur=4;
   for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-22,-9);ctx.lineTo(-22,-22);ctx.lineTo(-9,-22);ctx.stroke();ctx.rotate(Math.PI/2);}
   ctx.restore();
 }
if(s.encounters?.cue>0){ctx.save();ctx.textAlign='center';ctx.font='900 italic 32px \"Barlow Condensed\"';ctx.fillStyle=s.encounters.lock?'#ffcc7c':'#b4fa36';ctx.strokeStyle='#08100c';ctx.lineWidth=5;const caption=s.encounters.lock?'← AMBUSH · BOTH SIDES →':'GO! →';ctx.strokeText(caption,W/2,210);ctx.fillText(caption,W/2,210);ctx.restore();}
if(s.stage===1){ctx.fillStyle='#b4fa36';ctx.font='700 17px "Barlow Condensed"';ctx.textAlign='center';ctx.fillText('COMMAND CENTER  ❯',3210-c,G-220);}
}
// Floating embers give the environment a quiet, continuous sense of life.
for(let i=0;i<22;i++){const x=(i*181+time*(7+i%4))%W,y=(i*79-time*(8+i%7)+H*10)%H;ctx.fillStyle=`rgba(242,181,90,${.13+(i%3)*.1})`;ctx.fillRect(x,y,i%2+1,i%2+1);}ctx.restore();}
function focusFire(){
 if(mode!=='playing'||(state.encounter&&state.encounter.phase!=='foot'))return;
 const target=cycleFocus(state);
 radio(target?'FACE · '+(target.name||'COBRA TROOPER'):'FACE NEAREST');
}
$('focus-fire').onclick=focusFire;
$('pad-audio').onclick=unlockAudio;
function refreshPadGuide(){
 const menu=padMenu();
 const air=state?.encounter?.phase==='flight';
 const guide=menu===$('intro')?'A  Solo / Squad    ·    X  Campaign    ·    Y  Field manual':
  menu===$('story')?'A  Next    ·    LB  Back    ·    Start  Skip':
  menu===$('squad-modal')?'D-pad  Navigate    ·    A  Select    ·    B  Back    ·    Start  Deploy':
  menu===$('break-panel')?'Start  Resume    ·    X  Campaign    ·    Y  Field manual':
  menu?'D-pad  Navigate    ·    A  Select    ·    B  Back':
  state?.stage===DOJO?'X  Sword · Y  Star · RT  Punch · RB  Kick · A  Jump / flip · LS  Smoke':
  air?'RT  Cannons    ·    RB  Missiles    ·    A / LT  Climb / Dive    ·    B  Flares':
  state?.mounted?'RT  Cannons    ·    RB  Rockets    ·    B  Boost    ·    LB  Exit / Revive    ·    D-pad  Specials':
  state&&ninja(state)?'X  Sword · Y  Star · RT  Fire · RB  Grenade · A  Jump / flip · B  Roll':
  'RT  Fire    ·    RB  Grenade    ·    A  Jump / flip    ·    LT  Duck    ·    B  Roll    ·    LB  Board / Revive    ·    D-pad  Specials';
 if($('pad-guide').textContent!==guide)$('pad-guide').textContent=guide;
 $('pad-audio').hidden=!(gameAudio.enabled&&gameAudio.started&&!gameAudio.paused&&gameAudio.ctx?.state==='suspended');
}
function refreshDisplay(){
 if(pad.connected)refreshPadGuide();
 $('focus-fire').disabled=mode!=='playing'||!!(state?.encounter&&state.encounter.phase!=='foot');
 const paused=mode==='paused'&&!document.querySelector('.modal:not(.hidden)');
 if($('break-panel').hidden===paused){
   $('break-panel').hidden=!paused;
   if(paused){
     $('break-stage').textContent=MISSIONS[state.stage].name+'  /  '+state.op.level.toUpperCase();
     $('break-info').textContent=state.op.title+'  '+state.op.count+'/3   ·   '+state.score.toLocaleString()+' PTS';
   }
 }
}
function frame(now){
 pad.poll(now);refreshDisplay();
 const dt=Math.min((now-previous)/1000,.1);previous=now;
 if(mode!=='paused'){
  time+=dt;
  if(mode==='dying')updateDeathSequence(dt);
  if(mode==='playing'){
   let remaining=dt;
   while(remaining>0&&mode==='playing'){
    const step=Math.min(remaining,1/60);update(step);remaining-=step;
   }
  }
  if(gameAudio.enabled&&state){
   const active=mode==='playing'||mode==='dying';
   gameAudio.destruction.fires(active?state.blasts:[],state.camera);
  }
 }
 draw();requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
$('deploy').onclick=()=>chooseSquad(1);$('jungle-start').onclick=()=>chooseSquad(3);$('restart').onclick=retryMission;$('pause').onclick=pause;$('campaign').onclick=openCampaign;
let helpMode='intro';function openHelp(){closeOverlay(false);helpMode=!$('campaign-modal').classList.contains('hidden')?campaignMode:mode;$('campaign-modal').classList.add('hidden');if(mode==='playing')pause();$('modal').classList.remove('hidden');}function closeHelp(){$('modal').classList.add('hidden');if(helpMode==='playing'&&mode==='paused')pause();}$('help').onclick=openHelp;$('close').onclick=closeHelp;$('understood').onclick=closeHelp;
function refreshSound(){sound=gameAudio.enabled;if(!sound)voices.stop();$('sound').innerHTML='♫ <span>'+(sound?'ON':'OFF')+'</span>';$('sound').setAttribute('aria-label',sound?'Mute music and sound':'Enable music and sound');$('sound').setAttribute('aria-pressed',String(sound));}
$('sound').onclick=()=>{gameAudio.setEnabled(!gameAudio.enabled);refreshSound();};
$('music-volume').value=Math.round(gameAudio.volume*100);$('music-volume').oninput=e=>gameAudio.setVolume(Number(e.target.value)/100);refreshSound();
$('boarding-prompt').onclick=()=>{pendingBoard=true;};
let campaignMode='intro',fromCampaign=false,keepDraft=false;
function openCampaign(){
 const fromRoster=!$('squad-modal').classList.contains('hidden');
 const stage=fromRoster?queuedStage:state?.stage;
 keepDraft=fromRoster;
 // A roster opened from the campaign sits above the same paused game
 // or briefing. Going back a level must not restart or resume it.
 if(!fromRoster||!fromCampaign){
  campaignMode=overlayResume?'playing':!$('modal').classList.contains('hidden')?helpMode:mode;
 }
 if(scene)voices.stop();
 for(const b of document.querySelectorAll('#mission-list [data-mission]')){
  const n=Number(b.dataset.mission),r=record.medals[n];
  b.style.setProperty('--scene','url("'+images[MISSIONS[n].bg].src+'")');
  b.querySelector('i').textContent=r?'★'.repeat(r.stars)+'  '+r.score.toLocaleString():'›';
 }
 closeOverlay(false);
 $('modal').classList.add('hidden');
 if(mode==='playing')pause();
 $('campaign-modal').classList.remove('hidden');
 const current=$('mission-list').querySelector('[data-mission="'+stage+'"]');
 (current||$('mission-list').firstElementChild).focus();
}
function closeCampaign(){
 $('campaign-modal').classList.add('hidden');
 keepDraft=false;
 if(campaignMode==='playing'&&mode==='paused')pause();
 if(mode==='cutscene'&&scene)renderStory();
 else if(mode==='playing')canvas.focus({preventScroll:true});
 else if(mode==='intro')$('campaign').focus();
 else if(mode==='paused')$('return-play').focus();
}
$('campaign-close').onclick=closeCampaign;
$('break-campaign').onclick=openCampaign;
function action(key){
 if(mode!=='playing'||convoyTransition(state))return;
 if(['1','2','3'].includes(key))pendingSwitch=Number(key)-1;
 const slot=keyboardSpecials.indexOf(key.toUpperCase());
 if(slot>=0&&(slot<3||state.solo))pendingSpecials.push(slot);
 if(key==='n')disappear(state,state);
 if(key==='b'&&state.stage!==DOJO&&!state.mounted){cycleWeapon(state.loadouts[state.hero]);updateHud();}
 if(key==='f'||key==='v'){pendingMelee=key;meleeBuffer=.55;}
 if(key===' ')pendingJump=true;
 if(key==='k')pendingGrenade=true;
 if(key==='Shift'||key==='l')pendingRoll=true;
 if(key==='e')pendingBoard=true;
 if(key==='z')focusFire();
}
function releaseInputs(){
 mousePoint=null;keys.clear();mouseFire=false;mouseAlt=false;
 pendingJump=pendingRoll=pendingGrenade=pendingBoard=false;
 pendingMelee=null;meleeBuffer=0;pendingSwitch=-1;pendingSpecials=[];
}
function padMenu(){
 const modal=document.querySelector('.modal:not(.hidden)');
 if(modal)return modal;
 const id={intro:'intro',paused:'break-panel',cutscene:'story',won:'result',lost:'result'}[mode];
 return id?$(id):null;
}
function padInitial(menu){
 if(menu===$('modal'))return $('close');
 if(menu===$('squad-modal'))return menu.querySelector('[data-mode][aria-pressed=true]');
 if(menu===$('campaign-modal'))return menu.querySelector('[data-mission]:focus')||menu.querySelector('[data-mission]');
 return menu?.querySelector('.primary:not(:disabled),button:not(.close):not(:disabled)');
}
function padHighlight(){
 const menu=padMenu();
 highlight(menu&&menu!==$('story')?padInitial(menu):null);
}
function menuAction(key){
 const menu=padMenu();
 if(!menu)return;
 if(menu===$('story')){
  if(key===' '||key==='k')nextStory();
  else if(key==='Shift'||key==='pause')endStory();
  else if(key==='e')$('story-back').click();
  return;
 }
 if(key==='Shift'){
  if(menu===$('break-panel'))pause();
  else menu.querySelector('.close')?.click();
 }else if(key==='pause'){
  if(menu===$('squad-modal'))$('squad-deploy').click();
  else if(menu===$('break-panel'))pause();
  else if(menu===$('intro'))chooseSquad(1);
  else if(menu===$('result'))retryMission();
 }else if(key==='v'&&(menu===$('intro')||menu===$('break-panel')))openHelp();
 else if(key==='f'&&(menu===$('intro')||menu===$('break-panel')))openCampaign();
 else if(key===' '){
  const selected=menu.querySelector('.pad-focus')||padInitial(menu);
  selected?.click();
  if(selected?.dataset.hero&&menu===padMenu()){
   highlight([...menu.querySelectorAll('[data-hero]')].find(b=>b.dataset.hero===selected.dataset.hero));return;
  }
 }else return;
 if(padMenu()!==menu||!menu.querySelector('.pad-focus'))padHighlight();
}

const pad=controller({
 inMenu:()=>mode!=='playing',
 onChange(connected,lost){
  $('pad-status').hidden=!connected;
  $('pad-roster').hidden=!connected;
  if(lost&&mode==='playing'){releaseInputs();pause();}
  if(!connected)highlight(null);
  else if(mode!=='playing')padHighlight();
 },
 onDirection(dir){
  const menu=padMenu();
  if(!menu||menu===$('story'))return;
  if(menu===$('modal')){
   menu.firstElementChild.scrollBy(0,dir==='down'?130:dir==='up'?-130:0);return;
  }
  moveHighlight(menu,dir,padInitial(menu));
 },
 onPress(key,menu){
  if(menu){menuAction(key);return;}
  if(key==='pause'){pause();padHighlight();return;}
  if(key==='next'){
   const alive=state.squad.map((a,i)=>({a,i})).filter(({a})=>isAlive(a));
   if(alive.length)pendingSwitch=alive[state.padLeader++%alive.length].i+1;
   return;
  }
  if(key==='e'&&state?.convoy&&reviveTarget(state))return;
  action(key);
 }
});
const controls={
 has:key=>keys.has(key)||pad.held.has(key)||(key==='k'&&mouseAlt),
 get steering(){return mousePoint&&!this.has('h')?steerTo(state,mousePoint):null;}
};
function setSteering(enabled,remember){
 mousePoint=null;
 for(const k of mouseSpecials)keys.delete(k.toLowerCase());
 specialKeys=enabled?mouseSpecials:keyboardSpecials;
 if(remember){
  mousePreference=enabled?'mouse':'keyboard';
  try{storage.setItem('joe-steering',mousePreference);}catch{}
 }
 refreshSquadUI();
 if(state){
  setTouchMode(['launching','flight','victory','defeat'].includes(state.encounter?.phase));
  if(mode==='playing')radio(enabled?'MOUSE MOVE · WASD specials · G to switch':'KEYBOARD MOVE · Q R T X specials · G to switch');
 }
}
$('steering').onclick=()=>setSteering(!mouseMode(),true);
canvas.addEventListener('pointermove',e=>{
 if(mode!=='playing'||e.pointerType!=='mouse'||convoyTransition(state))return;
 if(mouseSpecials.some(k=>keys.has(k.toLowerCase())))return;
 if(!mouseMode()){
  if(mousePreference==='keyboard'||!e.movementX&&!e.movementY)return;
  setSteering(true,false);
 }
 mousePoint=canvasPoint(e,canvas);
});
canvas.addEventListener('pointerleave',()=>{mousePoint=null;});
let mouseAlt=false,wheelTime=-Infinity;
function unlockAudio(){
 if(gameAudio.enabled&&!gameAudio.paused&&gameAudio.ctx?.state==='suspended')gameAudio.ctx.resume();
}
window.addEventListener('pointerdown',unlockAudio);
window.addEventListener('keydown',unlockAudio);
window.addEventListener('keydown',e=>{
 const modal=document.querySelector('.modal:not(.hidden)');
 if(modal){
  if(e.key==='Escape'&&!e.repeat){e.preventDefault();modal.querySelector('.close')?.click();}
  return;
 }
 if(mode==='cutscene'){
  if(e.key==='ArrowLeft'){
   e.preventDefault();
   if(!e.repeat)$('story-back').click();
  }else if(['Enter',' ','ArrowRight'].includes(e.key)){
   if(e.key!=='ArrowRight'&&e.target instanceof HTMLButtonElement)return;
   e.preventDefault();if(!e.repeat)nextStory();
  }else if(e.key==='Escape')endStory();
  return;
 }
 if((e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)&&e.key!=='Escape')return;
 if([' ','ArrowUp','ArrowLeft','ArrowRight','ArrowDown'].includes(e.key))e.preventDefault();
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 if(key==='g'&&mode==='playing'){
  if(!e.repeat)setSteering(!mouseMode(),true);
  return;
 }
 const slot=mouseSpecials.indexOf(key.toUpperCase());
 if(mouseMode()&&slot>=0){
  if(!e.repeat&&mode==='playing'&&!convoyTransition(state)){
   if(slot===3&&!state.solo)pendingSpecials.push(0,1,2);
   else pendingSpecials.push(slot);
  }
  return;
 }
 if(!e.repeat){
  if(key==='p'||key==='Escape'){pause();return;}
  if(key==='Enter'&&['intro','won','lost'].includes(mode)){
   e.preventDefault();if(mode==='intro')chooseSquad(1);else retryMission();return;
  }
  if(key==='m'){$('sound').click();return;}
  action(key);
 }
 if(mode==='playing')keys.add(key);
});
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>{releaseInputs();if(mode==='playing')pause();});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('mousedown',e=>{
 if(mode!=='playing')return;
 e.preventDefault();canvas.focus({preventScroll:true});
 if(e.button===0)mouseFire=true;
 if(e.button===2){mouseAlt=true;action('k');}
 if(e.button===1)action('z');
});
window.addEventListener('mouseup',e=>{
 if(e.button===0)mouseFire=false;
 if(e.button===2)mouseAlt=false;
});
canvas.addEventListener('wheel',e=>{
 if(mode!=='playing'||state.stage===DOJO||state.mounted||state.encounter?.phase==='flight')return;
 e.preventDefault();
 if(e.timeStamp-wheelTime>160){action('b');wheelTime=e.timeStamp;}
},{passive:false});
for(const btn of document.querySelectorAll('[data-key]')){btn.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(btn.dataset.key);if(['f','v'].includes(btn.dataset.key))action(btn.dataset.key);if(btn.dataset.key===' ')pendingJump=true;if(btn.dataset.key==='k')pendingGrenade=true;if(btn.dataset.key==='Shift')pendingRoll=true;if(btn.dataset.key==='e')pendingBoard=true;btn.setPointerCapture(e.pointerId);});for(const event of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(event,()=>keys.delete(btn.dataset.key));}
// Exposes read-only combat diagnostics for repeatable functional checks.
window.gameSnapshot=()=>({mode,flipTime:state?.flipTime||0,stars:state?.stars.map(({x,y,vx,lane,enemy})=>({x,y,vx,lane,enemy}))||[],mouseSteering:mouseMode(),controller:pad.connected,solo:state?.solo,soloCooldowns:state?.soloCooldowns,combo:state?.combo?{...state.combo}:null,operation:state?.op?{count:state.op.count,level:state.op.level,chain:state.op.chain,focus:state.focus?.name||null}:null,death:state?.death?{...state.death}:null,melee:state?{active:state.melee?{...state.melee}:null,counts:{...state.meleeCounts}}:null,encounters:encounterSnapshot(state?.encounters),story:scene?{stage:scene.stage,index:scene.index,total:scene.lines.length,line:scene.lines[scene.index]}:null,voices:voices.snapshot(),convoy:state?.convoy?{...state.convoy,members:[state,...state.squad].map(a=>({hero:a.hero,mounted:!!a.mounted,wheelTravel:a.wheelTravel||0,type:state.loadouts[a.hero].vehicleType,hp:state.loadouts[a.hero].vehicleHP}))}:null,selectedSquad:[...selection],...(state?{hero:state.hero,weapon:{...state.loadouts[state.hero],ammo:{...state.loadouts[state.hero].ammo}},pickups:state.pickups,drops:state.drops.map(d=>({...d,screen:projectPoint(d.x,d.ground,d.ground,state.camera)})),charges:state.charges.length,targets:state.enemies.filter(e=>e.hp>0&&!e.reserve).map(e=>({x:e.x,ground:e.ground,hp:e.hp,boss:!!e.boss,name:e.name||null,sprite:e.sprite,glider:!!e.glider,bodyguard:!!e.bodyguard,leader:e.leader||null,altitude:e.altitude||0,elite:!!e.elite,uniform:e.uniform||null,operator:e.operator||null,transport:e.transport?{...e.transport}:null,wheelTravel:e.wheelTravel||0,run:e.run||0,air:e.air||0,flipTime:e.flipTime||0,motionCounts:{...e.motionCounts},entering:!!e.entering,side:e.attackSide,renderHeight:characterHeight(e),facing:e.dir||1,firing:(e.muzzleTime||0)>0,aim:e.aim?{...e.aim}:null,aimAngle:aimPose(e).angle,flight:e.flight?{...e.flight}:null,melee:e.melee?{...e.melee}:null,meleeCounts:{...e.meleeCounts},hitTime:e.hitTime||0,hitDirection:e.hitDirection||0,screen:projectPoint(e.x,e.y,e.ground,state.camera)})),bosses:state.enemies.filter(e=>e.boss).map(e=>({sprite:e.sprite,name:e.name,hp:e.hp,power:e.power,smoke:e.smokeTime||0,smokeUses:e.smokeUses||0,move:e.moveName||'AIM',x:e.x,y:e.y,ground:e.ground,run:e.run||0,air:e.air||0,flipTime:e.flipTime||0,motionCounts:{...e.motionCounts},specialUses:e.specialUses||0,warning:!!e.warning})),specials:Object.fromEntries(Object.entries(state.loadouts).map(([id,l])=>[id,{cooldown:l.specialCooldown,uses:l.specialUses}])),medical:{revives:state.revives||0,packs:state.healthPacks||0,reviving:state.reviving||null},crew: [state,...state.squad].map(a=>({hero:a.hero,smoke:a.smokeTime||0,smokeUses:a.smokeUses||0,hp:a.hp??HERO_HP,dead:!isAlive(a),rescue:a.rescue?{...a.rescue}:null,hidden:!!a.hidden,death:a.death?{...a.death}:null})),health:state.hp,x:state.x,y:state.y,ground:state.ground,duck:!!state.duck,rolling:isRolling(state),rollTime:state.rollTime,rollCooldown:state.rollCooldown,invulnerable:!!state.invulnerable,hitHeight:hitHeight(state),stage:state.stage,vehicles:state.enemies.filter(e=>e.vehicle&&e.hp>0).length,facing:state.dir,kills:state.kills,grenades:state.grenades,enemies:state.enemies.filter(e=>e.hp>0).length,score:state.score,shots:state.shots.length,projectiles:state.shots.slice(0,30).map(b=>({x:b.x,y:b.y,lane:b.lane,vlane:b.vlane||0,enemy:!!b.enemy,screen:projectPoint(b.x,b.y,b.lane,state.camera)})),impacts:state.comicImpacts.map(i=>({word:i.word,ground:i.ground,screen:projectPoint(i.x,i.y,i.ground,state.camera)})),combatFeedback:{hits:state.hitCount,comics:state.comicImpacts.length,rockets:state.shots.filter(b=>b.rocket).length,muzzleTime:state.muzzleTime||0,muzzleWeapon:state.firingWeapon||null,hitTime:state.hitTime||0},aim:state.aim?{...state.aim,angle:aimPose(state).angle}:null,perspective:{scale:depthScale(state.ground),height:characterHeight(state),screen:projectPoint(state.x,state.y,state.ground,state.camera)},animation:{moveDir:state.moveDir||state.dir,stride:state.stride||0,run:state.run||0,air:state.air||0,landing:state.landing||0},squad:state.squad.map(m=>({hero:m.hero,x:m.x,y:m.y,ground:m.ground,facing:m.dir,hidden:!!m.hidden,duck:!!m.duck,rolling:isRolling(m),run:m.run||0,air:m.air||0,stride:m.stride||0}))}:{}),siege:state?.encounter?{phase:state.encounter.phase,boardable:canBoard(state.encounter,state),crewAboard:state.encounter.crewAboard,rattler:{...state.encounter.rattler,screen:projectPoint(state.encounter.rattler.x,state.encounter.rattler.y,state.encounter.rattler.lane??650)},craft:{...state.encounter.craft,screen:projectPoint(state.encounter.craft.x,state.encounter.craft.y,state.encounter.craft.lane??650)},projectiles:state.encounter.projectiles.length,projectileSamples:state.encounter.projectiles.slice(0,12).map(p=>({lane:p.lane,team:p.team,screen:projectPoint(p.x,p.y,p.lane??650)})),enemyMissiles:state.encounter.projectiles.filter(p=>p.team==='enemy'&&p.kind==='missile').length}:null,music:gameAudio.snapshot(),characterRenderer:{...characterStatus(),...runAtlasStatus(),actionsReady:actionAtlasStatus().ready,actionSamples:actionAtlasStatus().samples,melee:meleeArtStatus()},assetError:assetError?String(assetError.message||assetError):null,assetsReady:deploymentReady()});

// Squad selection, per-operative abilities and battlefield salvage.
function currentCrew(){return state?[state,...state.squad].map(e=>e.hero):selection;}
function refreshSquadUI(){
 const ids=currentCrew(),solo=ids.length===1;
 document.querySelector('.kit-heading small').textContent=solo?'SOLO':'YOUR SQUAD';
 $('steering').textContent=mouseMode()?'G · MOUSE ON':mousePreference==='keyboard'?'G · MOUSE OFF':'G · MOUSE MOVE';
 $('steering').setAttribute('aria-pressed',String(mouseMode()));
 canvas.classList.toggle('steering',mouseMode());
 document.querySelector('.kit-heading b').textContent=solo?specialKeys.join(' / ')+' specials':
  mouseMode()?'1 / 2 / 3 switch lead · W / A / S specials · D all ready':'1 / 2 / 3 switch lead · Q / R / T specials';
 document.querySelector('.squad>small').textContent=solo?'SOLO':'SQUAD';
 document.querySelector('.squad>b').textContent=ids.map(id=>hero(id).name.toUpperCase()).join(' / ');
 ['.duke','.recon','.heavy'].forEach((selector,i)=>{const node=document.querySelector(selector),def=hero(ids[i]),sprite=images['a'+def.sprite];node.style.display=ids[i]?'':'none';node.title=def.name;node.style.backgroundImage=`url(${portraitURL(sprite)})`;node.style.backgroundSize='cover';node.style.backgroundPosition='center';});
 $('boarding-prompt').querySelector('small').textContent=ids.map(id=>hero(id).name.toUpperCase()).join(' + ');
 $('solo-actions').hidden=!solo;
 $('solo-actions').innerHTML=solo?specialKeys.map((k,i)=>
  `<button data-special="${i}"><kbd>${k}</kbd><span></span><small></small></button>`).join(''):'';
 $('special-controls').innerHTML=solo?'':ids.map((id,i)=>{
  const h=hero(id);
  return `<div class="special-slot ${i===0?'active':''}"><button class="switch-hero" data-lead="${i}" title="${i+1}: lead as ${h.name}"><img src="${portraitURL(images['a'+h.sprite])}" alt=""/><span>${i+1} · ${h.name.toUpperCase()} <small class="operative-health">${state?isAlive([state,...state.squad][i])?Math.ceil([state,...state.squad][i].hp??HERO_HP)+' HP':'DOWN':HERO_HP+' HP'}</small></span></button><button class="special-fire" data-special="${i}" title="${h.detail}">${specialKeys[i]} · ${h.special.toUpperCase()}<small>READY</small></button></div>`;
 }).join('');
 for(const b of document.querySelectorAll('[data-lead]'))b.onclick=()=>{if(mode==='playing'&&state.encounter?.phase!=='flight')pendingSwitch=Number(b.dataset.lead);};
 for(const b of document.querySelectorAll('[data-special]'))b.onclick=()=>{if(mode==='playing')pendingSpecials.push(Number(b.dataset.special));};
}
function updateSoloUI(air){
 const s=state,h=hero(s.hero),dojo=s.stage===DOJO,flight=s.encounter?.phase==='flight';
 const loading=convoyTransition(s)||s.encounter?.phase==='boarding';
 for(const [i,b] of [...$('solo-actions').children].entries()){
  let name,detail,cd,duration,blocked=loading;
  if(air){
   const move=flightMoves[i];
   name=move.name;detail=move.detail;duration=move.cooldown;cd=s.encounter.craft.cooldowns[i];blocked=!flight;
  }else if(i>0){
   const move=soloMoves[i-1];
   name=soloName(h.id,i-1,s.mounted);
   detail=s.mounted?['Ram enemies in your lane.','Recover up to 85 armor.','Launch three low rockets.'][i-1]:move.detail;
   cd=s.soloCooldowns[i-1];duration=move.cooldown;blocked||=!soloReady(s,i-1);
  }else if(dojo){
   name=ninja(s)?'Smoke':'Kick';detail=ninja(s)?'Disappear for two seconds.':'Kick at close range.';
   cd=ninja(s)?s.smokeCooldown:s.meleeCooldown;duration=ninja(s)?8:.78;
   blocked||=s.combo||s.rushTime||s.smokeTime||s.melee;
  }else{
   name=s.mounted?VEHICLE_SPECIALS[h.id]:h.special;
   detail=s.mounted?name:soloDetail(h.id);cd=s.loadouts[h.id].specialCooldown;duration=h.cooldown;
   blocked||=s.combo||s.rushTime||s.smokeTime;
  }
  const status=cd>0?cd.toFixed(1)+'s':blocked?'WAIT':!air&&comebackReady(s)?'COMEBACK':'READY';
  b.disabled=mode!=='playing'||!isAlive(s)||!!blocked||cd>0;
  if(b.title!==detail)b.title=detail;
  if(b.children[1].textContent!==name)b.children[1].textContent=name;
  if(b.lastChild.textContent!==status)b.lastChild.textContent=status;
  b.style.setProperty('--charge',Math.round(100*(1-(cd||0)/duration))+'%');
 }
}
function updateSpecialUI(air){
 if(!state)return;
 const ids=currentCrew();
 if(state.solo)updateSoloUI(air);
 else for(const [i,b]of [...$('special-controls').querySelectorAll('[data-special]')].entries()){
 const a=[state,...state.squad][i],h=hero(ids[i]),l=state.loadouts[h.id],cooldown=l.specialCooldown;const slot=b.closest('.special-slot');slot.classList.toggle('fallen',!isAlive(a));slot.querySelector('.operative-health').textContent=isAlive(a)?Math.ceil(a.hp??HERO_HP)+' HP':'DOWN';slot.querySelector('[data-lead]').disabled=convoyTransition(state)||!isAlive(a);const text=`${specialKeys[i]} · ${h.special.toUpperCase()}`;b.firstChild.textContent=text;if(state.mounted)b.firstChild.textContent=`${specialKeys[i]} · ${VEHICLE_SPECIALS[h.id]}`;b.querySelector('small').textContent=air?'ON FOOT ONLY':cooldown>0?`${cooldown.toFixed(1)}s`:comebackReady(state)?'COMEBACK':'READY';b.disabled=mode!=='playing'||air||convoyTransition(state)||cooldown>0||!isAlive(a);
 }
 const dojo=state.stage===DOJO;
 if(dojo&&!state.solo)for(const [i,b] of [...document.querySelectorAll('[data-special]')].entries()){
  const a=[state,...state.squad][i],smoke=ninja(a),cd=smoke?a.smokeCooldown:a.meleeCooldown;
  b.disabled=mode!=="playing"||!isAlive(a)||cd>0;
  b.firstChild.textContent=specialKeys[i]+(smoke?' · SMOKE':' · KICK');
  b.querySelector('small').textContent=cd>0?cd.toFixed(1)+'s':comebackReady(state)?'COMEBACK':'READY';
 }
 const button=$('smoke-action');
 button.classList.toggle('hidden',!ninja(state)||!!air||!!state.mounted);
 button.disabled=convoyTransition(state)||state.smokeCooldown>0||!!state.combo;
 button.textContent='N · SMOKE'+(state.smokeCooldown>0?' '+state.smokeCooldown.toFixed(1)+'s':'');
 $('cycle-weapon').classList.toggle('hidden',dojo);
 $('pickup-status').classList.toggle('hidden',dojo);
 $('cycle-weapon').disabled=dojo||!!air||!!state.mounted;
}
function switchLeader(index){if(!state||index===0||index>2||state.encounter&&state.encounter.phase!=='foot')return;if(!exchangeLeader(state,index))return;pendingMelee=null;setTouchMode(false);refreshSquadUI();radio(hero(state.hero).name.toUpperCase()+': Taking point.');updateHud();}
function openOverlay(id){
 voices.stop();overlayResume=mode==='playing';if(overlayResume)pause();mousePoint=null;keys.clear();mouseFire=false;mouseAlt=false;
 for(const other of ['modal','campaign-modal','squad-modal','music-modal'])$(other).classList.add('hidden');$(id).classList.remove('hidden');
 $(id).querySelector('button').focus();
}
function closeOverlay(resume=true){const open=!$('squad-modal').classList.contains('hidden')||!$('music-modal').classList.contains('hidden');$('squad-modal').classList.add('hidden');$('music-modal').classList.add('hidden');if(open&&resume&&overlayResume&&mode==='paused')pause();overlayResume=false;}
let squadDraft,soloChoice=savedSolo;
let choosingSolo=false;
function chooseSquad(stage=state?.stage||1){
 fromCampaign=!$('campaign-modal').classList.contains('hidden');
 $('brief').textContent=MISSIONS[stage].number+'  /  '+MISSIONS[stage].name+'  ·  BONUS · '+assignments[stage][0];
 queuedStage=stage;
 if(!fromCampaign||!keepDraft){
  $('level').value=record.level;
  squadDraft=selection.length===3?[...selection]:readSquad();
  draft=[...selection];
  choosingSolo=draft.length===1;
 }
 keepDraft=false;
 openOverlay('squad-modal');
 renderRoster();
}
const validDraft=()=>choosingSolo?draft.length===1&&ROSTER.some(h=>h.id===draft[0]):validSquad(draft);
for(const button of document.querySelectorAll('[data-mode]'))button.onclick=()=>{
 const next=button.dataset.mode==='solo';
 if(next===choosingSolo)return;
 if(next){
  squadDraft=[...draft];
  draft=[ROSTER.some(h=>h.id===soloChoice)?soloChoice:draft[0]||selection[0]];
 }else{
  soloChoice=draft[0];
  draft=[...squadDraft];
 }
 choosingSolo=next;
 renderRoster();
};
function soloDetail(id,dojo=false){
 if(dojo)return 'F sword · V throwing star · '+specialKeys[3]+' at close range to chain strikes.';
 if(ninja({hero:id}))return 'On foot · F sword · V throwing star · N smoke. '+hero(id).detail;
 const notes={duke:'Double your damage for eight seconds.',sarge:'Gain five seconds of protection and stun nearby enemies.',doc:'Restore up to 65 HP and clear venom.',beachhead:'Vanish briefly and strike a nearby target.',stalker:'Stun nearby enemies, slow their fire and deal 50% more damage for nine seconds.'};
 return notes[id]||hero(id).detail;
}
function soloBrief(id){
 const h=hero(id),combo=combos[id],dojo=queuedStage===DOJO;
 const primary=dojo?(ninja(h)?'Smoke':'Kick'):h.special;
 const strikes=[...combo.pattern].map(k=>k==='p'?'Punch':'Kick').join(' · ');
 const move=(key,name,detail)=>`<div class="solo-skill"><b><kbd>${key}</kbd> ${name}</b><small>${detail}</small></div>`;
 return `<div class="solo-summary">
  <div class="solo-lead"><img src="${portraitURL(images['a'+h.sprite])}" alt=""/><b>${h.name}</b></div>
  ${move(specialKeys[0],primary,dojo?'Dojo move':h.role)}
  ${move(specialKeys[1],'Rush roll','Strike and stun')}
  ${move(specialKeys[2],'Second wind','+45 HP and shield')}
  ${move(specialKeys[3],combo.name,strikes)}
 </div>`;
}
function renderRoster(){
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(choosingSolo===(b.dataset.mode==='solo')));
 $('squad-title').textContent=choosingSolo?'CHOOSE YOUR JOE':'CHOOSE YOUR THREE';
 $('mode-guide').textContent=choosingSolo?'Choose 1 of 28 Joes for smaller waves, less incoming damage and four special moves.':'Pick 3 of 28 operatives. Your first choice leads the squad.';
 $('selected-slots').innerHTML=choosingSolo?soloBrief(draft[0]):Array.from({length:3},(_,i)=>{const h=draft[i]?hero(draft[i]):null;return h?`<div class="chosen-slot"><span class="slot-number">${i+1}</span><img src="${portraitURL(images['a'+h.sprite])}" alt=""/><div><b>${h.name}</b><small>${h.special.toUpperCase()}</small></div></div>`:`<div class="chosen-slot empty"><b>CHOOSE OPERATIVE ${i+1}</b></div>`;}).join('');
 $('roster-grid').innerHTML=ROSTER.map(h=>`<button class="roster-card" data-hero="${h.id}" aria-pressed="${draft.includes(h.id)}" title="${h.detail}">${draft.includes(h.id)?`<span class="selected-number">${draft.indexOf(h.id)+1}</span>`:''}<img src="${portraitURL(images['a'+h.sprite])}" alt="${h.name}"/><span><b>${h.name}</b><small>${h.role}</small><em>${h.special}</em></span></button>`).join('');
 $('squad-message').textContent=choosingSolo?soloDetail(draft[0],queuedStage===DOJO):validSquad(draft)?`READY · ${MISSIONS[queuedStage].name}. Click a selected operative to replace them.`:`${draft.length}/3 SELECTED · Choose ${3-draft.length} more. Each operative has a unique special.`;
 updateDeployStatus();
 for(const b of document.querySelectorAll('[data-hero]'))b.onclick=()=>{const id=b.dataset.hero;if(choosingSolo)draft=[id];else if(draft.includes(id))draft=draft.filter(x=>x!==id);else if(draft.length<3)draft.push(id);else{$('squad-message').textContent='Three slots filled. Deselect an operative to replace them.';return;}renderRoster();};
}
$('squad-open').onclick=()=>chooseSquad();
$('squad-missions').onclick=openCampaign;
$('squad-close').onclick=()=>fromCampaign?openCampaign():closeOverlay();
$('squad-deploy').onclick=()=>{if(assetError){window.location.reload();return;}if(!validDraft()||!deploymentReady()){updateDeployStatus();return;}selection=[...draft];try{if(!choosingSolo)localStorage.setItem('joe-squad',JSON.stringify(selection));localStorage.setItem('joe-solo',choosingSolo?selection[0]:'');}catch{}overlayResume=false;start(queuedStage);};
$('smoke-action').onclick=()=>{if(mode==='playing')disappear(state,state);};
$('cycle-weapon').onclick=()=>{if(state&&state.stage!==DOJO&&!state.mounted){cycleWeapon(state.loadouts[state.hero]);updateHud();}};
$('mission-list').innerHTML=CAMPAIGN_ORDER.map(stage=>{const m=MISSIONS[stage];return `<button data-mission="${stage}"><b>${m.number}</b><span>${m.name}<small>${m.objective}</small></span><i>❯</i></button>`;}).join('');
for(const b of document.querySelectorAll('[data-mission]'))b.onclick=()=>chooseSquad(Number(b.dataset.mission));

function updateFieldItems(dt){
 const s=state;
 for(const drop of s.drops){drop.life-=dt;
  if(drop.kind==='health'){const collector=healthCollector(s,drop);if(collector){const healed=collectHealth(collector,drop);if(healed){s.healthPacks=(s.healthPacks||0)+1;const message=hero(collector.hero).name.toUpperCase()+': +'+healed+' HEALTH';$('pickup-status').textContent=message;radio(message);tone(780,.18,'triangle',.04);}}continue;}
  const collector=livingCrew(s).find(e=>canCollectDrop(e,drop));if(collector&&drop.life>0){drop.life=0;s.pickups++;const message=hero(s.hero).name.toUpperCase()+': '+collectDrop(s.loadouts[s.hero],drop)+' · J TO FIRE / B TO SWITCH';$('pickup-status').textContent=message;radio(message);tone(620,.12,'triangle',.035);}}
 s.drops=s.drops.filter(d=>d.life>0);
 for(const charge of s.charges){charge.life-=dt;if(charge.life<=0&&!charge.exploded){charge.exploded=true;detonate(charge.x,charge.ground-45,charge.ground,11);if(charge.enemy){for(const a of livingCrew(s))if(Math.abs(a.x-charge.x)<charge.radius&&Math.abs(a.ground-charge.ground)<65&&a.air<90)hurtOperative(a,charge.damage);}else for(const e of s.enemies)if(e.hp>0&&!e.reserve&&withinBlast(e,charge.x,charge.ground,charge.radius,120))hitEnemy(e,charge.damage,e.x,e.y-60);}}
 s.charges=s.charges.filter(c=>c.life>0);
 for(const a of livingCrew(s))if(a.poison>0){if(a!==s)a.poison=Math.max(0,a.poison-dt);a.poisonClock=(a.poisonClock||0)+dt;if(a.poisonClock>1){a.poisonClock=0;hurtOperative(a,3);}}
 updateHud();
}
const pickupSprites=[];let itemArtReady=false;
async function loadItemArt(){
 const im=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=assetURL('skyhawk.png');});
 // Production item art is cropped from the existing painted vehicle weapons.
 const regions=[[190,408,95,30],[728,460,304,95],[190,408,140,30],[728,460,304,95]];
 for(const [x,y,w,h]of regions){const c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(im,x,y,w,h,0,0,w,h);const data=cx.getImageData(0,0,w,h);for(let i=3;i<data.data.length;i+=4)data.data[i]=data.data[i]>=220?255:0;cx.putImageData(data,0,0);pickupSprites.push(c);}
 const belt=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=assetURL('squad.png');});
 const ammo=document.createElement('canvas');ammo.width=55;ammo.height=90;const ac=ammo.getContext('2d');ac.drawImage(belt,235,208,55,90,0,0,55,90);pickupSprites[0]=ammo;
 pickupSprites[2]=launcherSprite('launcher');pickupSprites[4]=launcherSprite('grenade');itemArtReady=true;
}
const itemArtworkReady=loadItemArt();
function drawHeldWeapon(c,actor,camera){const point=projectPoint(actor.x,actor.y-79,actor.ground,camera),scale=point.scale,key=state.loadouts[actor.hero].weapon,art=pickupSprites[WEAPONS[key].art];if(!art)return;const socket=weaponSocket(actor);
 c.save();c.translate(point.x+actor.dir*(socket?.carry??9),point.y+79-(socket?.carryRise??muzzleHeight(actor)));
 c.scale(actor.dir*scale,scale);c.rotate(socket?.angle??aimPose(actor).angle);
 if(key==='launcher'||key==='grenade'){if(key==='grenade')c.scale(.75,.75);drawLauncher(c,key);}else c.drawImage(art,4,-7,key==='minigun'?90:100,25);c.restore();}
// The supplied theme stays local to this browser; no third-party download is used.
$('music-open').onclick=()=>openOverlay('music-modal');$('music-close').onclick=()=>closeOverlay();
async function useTheme(file,persist=true){$('theme-status').textContent='Loading theme audio…';try{await gameAudio.setThemeFile(file);if(persist)await saveTheme(file);$('theme-status').textContent=`${file.name} · ${Math.round(gameAudio.themeBuffer.duration)} seconds · looping · saved in this browser`;}catch(error){$('theme-status').textContent='Could not load audio: '+error.message;}}
$('theme-file').onchange=e=>{const file=e.target.files[0];if(file)useTheme(file);};
$('theme-clear').onclick=async()=>{gameAudio.clearTheme();try{await saveTheme(null);}catch{}$('theme-file').value='';$('theme-status').textContent='Original action score · theme audio awaiting upload.';};
storedTheme().then(file=>{if(file)useTheme(file,false);}).catch(()=>{});
// Keep the deploy button in sync with every artwork/animation dependency.
// Portraits can finish before animation sheets; that must not freeze the button.
let cartoonsLoaded=false;
function deploymentReady(){return cartoonsLoaded&&!assetError&&expandedReady&&airRaidArtStatus().ready&&medicalArtStatus().ready&&biologicalArtStatus().ready&&meleeArtStatus().ready&&expansionArtStatus().ready&&combatFXStatus().ready&&itemArtReady&&siegeArtStatus().ready&&actionAtlasStatus().ready&&runAtlasStatus().ready&&characterStatus().ready&&Object.values(images).every(im=>im.complete&&im.naturalWidth>0);}
function updateDeployStatus(){
 const button=$('squad-deploy');
 if(assetError){button.disabled=false;button.setAttribute('aria-busy','false');button.textContent='RELOAD GAME · RETRY ARTWORK';$('squad-message').textContent='Some game artwork could not load. Reload the game to try again.';return;}
 const ready=deploymentReady();button.disabled=!validDraft()||!ready;button.textContent=ready?(choosingSolo?'DEPLOY SOLO ❯❯':'DEPLOY SELECTED SQUAD ❯❯'):'LOADING GAME ARTWORK…';button.setAttribute('aria-busy',String(!ready));
 if(!ready)$('squad-message').textContent='Loading character animations and game artwork. Deployment will unlock automatically.';
}
const castReady=Promise.all([characterArtworkReady,expandedArtworkReady,loadCastArt(),instructorReady,meleeArtReady,cartoonReady]).then(([, , cast,instructor,,cartoons])=>{
 Object.assign(images,cast);
 for(const id of Object.keys(cobraJoints))if(id!=='dojo')registerFighter(cast['a'+id],Number(id));
 for(const h of ROSTER.filter(h=>h.sprite<=34))registerFighter(images['a'+h.sprite],h.id,h.sprite===34?instructor.fight[0]:guardFrame(h.sprite));
 Object.assign(images,cartoons);cartoonsLoaded=true;
 refreshSquadUI();if(!$('squad-modal').classList.contains('hidden'))renderRoster();
});
Promise.all([castReady,specialArtReady,airRaidArtReady,characterArtworkReady,expandedArtworkReady,runAtlasReady,actionAtlasReady,siegeArtReady,combatFXReady,itemArtworkReady,expansionArtReady,meleeArtReady,biologicalArtReady,medicalArtReady,...backgroundLoads]).then(()=>{
 refreshSquadUI();if(!$('squad-modal').classList.contains('hidden'))renderRoster();else updateDeployStatus();
}).catch(error=>{assetError=error||new Error('Artwork could not load');updateDeployStatus();});

// A shared Solo link opens the roster without changing saved preferences.
if(new URLSearchParams(location.search).get('mode')==='solo'){
 selection=[selection[0]];
 chooseSquad(1);
}
