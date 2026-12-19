import {assetURL} from './asset-url.js';
// Original campaign dialogue. The president is a fictional story character.
export const BATTLE_CRIES={joe:'YO JOE!',cobra:'COOBRAAAA!',cobrala:'COOOBRAAA-LALALALALA!'};
const line=(speaker,text,side='joe',sprite=null)=>({speaker,text,side,sprite});
export const STORY={
 1:[line('THE PRESIDENT','Cobra has seized the Iron Serpent command network. Your orders: free the region, recover their plans, and stop the launch.'),line('SQUAD LEADER','We will take the perimeter, then cut the head off this operation.'),line('COBRA COMMANDER','Let the Joes come. Every road leads into my trap!','cobra'),line('THE SQUAD',BATTLE_CRIES.joe)],
 4:[line('SCARLETT','The swamp relays are feeding Cobra’s command center. Zartan and Firefly are protecting them.', 'joe',1),line('ZARTAN','In this swamp, even the shadows answer to me.','cobra',18),line('FIREFLY','One wrong step, Joes. That is all I need.','cobra',17)],
 11:[line('STORM SHADOW','My students guard the path to the command center. Leave your guns at the door.','cobra',3),line('SQUAD LEADER','Blades up. Use throwing stars at range and watch the smoke.'),line('STORM SHADOW','Watch both doors. More of my clan await the signal.','cobra',3)],
 2:[line('THE PRESIDENT','You have a clear path inside. Capture the command data and silence their weapons.'),line('MAJOR BLUDD','Cobra pays well for a victory. I intend to collect.','cobra',4),line('COBRA TROOPS',BATTLE_CRIES.cobra,'cobra',5)],
 10:[line('THE PRESIDENT','The command data points to Crimson Tower. Tomax and Xamot are financing the Iron Serpent network. Stop the twins before they move their reserves.'),line('TOMAX','An attack on one of us…','cobra',24),line('XAMOT','…is an attack on both of us. Crimson Guards, close the trap!','cobra',25),line('SQUAD LEADER','Watch both flanks. Red Crimson Guards and armored Vipers are mixed in with the regular troops.')],
 5:[line('DESTRO','The arsenal is ready. Our armor will crush their resistance.','cobra',15),line('BARONESS','Then let us give our guests a demonstration.','cobra',16),line('SQUAD LEADER','Destroy the depot. Keep the heavy weapons—we will need them.')],
 6:[line('SERPENTOR','The world will kneel before a new emperor. Cobra-La will rise, and I will lead its armies!','cobra',19),line('COBRA COMMANDER','My Rattler will keep the Joes from ever reaching you.','cobra'),line('SQUAD LEADER','Serpentor is falling back. Break through the citadel and reach our airfield.')],
 3:[line('THE PRESIDENT','Cobra Commander is airborne. Board the Tomahawk and intercept his Rattler before it reaches the city.'),line('COBRA COMMANDER','You cannot stop Cobra from the ground!','cobra'),line('SQUAD LEADER','Then we take this fight into the sky. All crew to the Tomahawk!'),line('THE SQUAD',BATTLE_CRIES.joe)],
 7:[line('THE PRESIDENT','The Rattler is down, but this is not over. Serpentor’s last convoy is heading for Cobra-La.'),line('SQUAD LEADER','Three operatives. Three vehicles. VAMP, MOBAT, RAM—mount up and stop that convoy.'),line('DESTRO','Stingers and H.I.S.S. tanks! Hold the road at all costs!','cobra',15),line('COBRA ARMOR',BATTLE_CRIES.cobra,'cobra',5)],
 8:[line('GOLOBULUS','Cobra-La waited in darkness while your civilization spread. Now our kingdom will reclaim the surface!','cobrala',23),line('PYTHONA','Your machines cannot save you here.','cobrala',21),line('SQUAD LEADER','Dismount. Disable the spore defenses and defeat the guardians.'),line('COBRA-LA GUARD',BATTLE_CRIES.cobrala,'cobrala',20)],
 9:[line('SERPENTOR','Golobulus has failed. I need no one! From my Air Chariot I will conquer the world myself!','cobra',19),line('THE PRESIDENT','This is your final objective. Remount your vehicles and bring Serpentor down.'),line('SQUAD LEADER','Watch his cannon locks and venom strikes. Together, we finish this!'),line('THE SQUAD',BATTLE_CRIES.joe)],
 victory:[line('SERPENTOR','Impossible! My empire…','cobra',19),line('THE PRESIDENT','Cobra’s command network is down. Cobra-La’s invasion is stopped. You brought your whole team home.'),line('SQUAD LEADER','Mission complete. Until the next call.'),line('THE SQUAD',BATTLE_CRIES.joe)],
};
export function storyLines(stage,leader){return (STORY[stage]||[]).map(l=>({...l,speaker:l.speaker==='SQUAD LEADER'?leader.toUpperCase():l.speaker}));}

export class BattleVoices{
 constructor(){this.enabled=true;this.counts={joe:0,cobra:0,cobrala:0};this.last={};this.clip=null;this.testTimer=null;try{this.enabled=localStorage.getItem('joe-voices')!=='off';}catch{}this.supported=typeof speechSynthesis!=='undefined'&&typeof SpeechSynthesisUtterance!=='undefined';}
 setEnabled(enabled){this.enabled=enabled;try{localStorage.setItem('joe-voices',enabled?'on':'off');}catch{}if(!enabled)this.stop();}
 stop(){if(this.supported)speechSynthesis.cancel();if(this.clip){this.clip.pause();this.clip.currentTime=0;this.clip=null;}clearTimeout(this.testTimer);}
 speak(text,side='joe',{interrupt=false,cry=false}={}){
  if(!this.enabled)return false;
  if(cry){this.stop();const clip=new Audio(assetURL('cry-'+side+'.mp3'));this.clip=clip;clip.volume=.85;clip.play().catch(()=>{});return true;}
  if(!this.supported)return false;
  if(interrupt)this.stop();else if(speechSynthesis.speaking)return false;
  const u=new SpeechSynthesisUtterance(text.replace(/COOOBRAAA-LALALALALA!/g,'Cobra la la la la la!').replace(/COOBRAAAA!/g,'Cobraaa!'));
  u.lang='en-US';u.rate=cry?.82:1;u.pitch=side==='joe'?1:side==='cobrala'?.48:.68;u.volume=1;
  const voice=speechSynthesis.getVoices().find(v=>/^en[-_]US/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));if(voice)u.voice=voice;
  speechSynthesis.speak(u);return true;
 }
 cry(side,now){if(now-(this.last[side]??-99)<16)return false;this.last[side]=now;this.counts[side]++;return this.speak(BATTLE_CRIES[side],side,{cry:true});}
 test(){if(!this.enabled)return;this.speak(BATTLE_CRIES.joe,'joe',{cry:true});this.clip.onended=()=>{this.speak(BATTLE_CRIES.cobra,'cobra',{cry:true});this.clip.onended=()=>this.speak(BATTLE_CRIES.cobrala,'cobrala',{cry:true});};}
 snapshot(){return {enabled:this.enabled,supported:this.supported,voices:this.supported?speechSynthesis.getVoices().length:0,cries:{...this.counts},clip:this.clip?{playing:!this.clip.paused,readyState:this.clip.readyState,duration:this.clip.duration||0}:null};}
}
