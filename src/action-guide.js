import {bladeKit,DOJO,ninja} from './ninja.js';
import {keyboardSpecials,mouseSpecials} from './steering.js';
import {hero} from './roster.js';
import {soloName} from './solo.js';
import {VEHICLE_SPECIALS} from './ground-vehicles.js';
import {flightMoves} from './air-combat.js';

// Keep the help strip in sync with the active leader and the input mode.
// Entries are [key, action]. The second row is the current crew's abilities.
export function moveGuide(s,air,mouse){
 const drive=s.mounted&&!air,dojo=s.stage===DOJO;
 const keys=mouse?mouseSpecials:keyboardSpecials;
 const moves=[[mouse?'Mouse':'WASD',air?'Fly':drive?'Drive':'Move']];
 if(air)moves.push(['Space','Climb'],['C','Dive'],['L / Shift','Flares'],['J','Cannon'],['K','Missiles']);
 else if(drive)moves.push(['L / Shift','Boost'],['J','Cannon'],['K','Rocket'],['E','Exit']);
 else{
  moves.push(['Space','Jump / flip'],['C','Duck'],['L / Shift','Roll']);
  moves.push(...(dojo?[['J','Punch'],['K','Kick']]:[['J','Fire'],['K','Grenade']]));
  moves.push(...(bladeKit(s.stage,s)?[['F','Sword swing'],['V','Throw star']]:[['F','Punch'],['V','Kick']]));
 }
 const abilities=[];
 if(air){
  if(s.solo)flightMoves.forEach((move,i)=>abilities.push([keys[i],move.name]));
 }else{
  const signature=a=>drive?VEHICLE_SPECIALS[a.hero]:dojo?(ninja(a)?'Smoke':'Kick'):hero(a.hero).special;
  if(s.solo){
   abilities.push([keys[0],signature(s)]);
   for(let i=0;i<3;i++)abilities.push([keys[i+1],soloName(s.hero,i,drive)]);
  }else{
   [s,...s.squad].forEach((a,i)=>abilities.push([keys[i],signature(a)]));
   if(mouse)abilities.push(['D','All']);
   abilities.push(['1–3','Lead']);
  }
  if(!s.solo)abilities.push(['H','Revive']);
  if(!drive){
   if(ninja(s))abilities.push(['N','Smoke']);
   if(!dojo)abilities.push(['B','Weapon']);
   if(s.convoy||s.stage===3)abilities.push(['E','Board']);
  }
 }
 return [moves,abilities];
}
export function showGuide(s,air,mouse){
 const rows=moveGuide(s,air,mouse).filter(row=>row.length);
 const item=([key,label])=>'<span><kbd>'+key+'</kbd> '+label+'</span>';
 const special=([key,label],index)=>index<(s.solo?4:3)
  ?'<button type="button" data-ability="'+index+'"><kbd>'+key+'</kbd> '+label+'</button>'
  :item([key,label]);
 const guide=document.getElementById('move-guide');
 guide.innerHTML=rows.map((row,i)=>'<div>'+row.map(i?special:item).join('')+'</div>').join('');
 for(const button of guide.querySelectorAll('button')){
  button.onclick=()=>document.querySelector('[data-special="'+button.dataset.ability+'"]')?.click();
 }
 document.getElementById('controls-copy').innerHTML=rows.flat().map(item).join(' <i>/</i> ');
}

// Mirror the actual ability buttons so their availability never drifts
// when a leader changes, falls, or boards a vehicle.
export function syncGuide(){
 const buttons=document.getElementById('move-guide').querySelectorAll('button');
 if(!buttons.length)return;
 const sources=document.querySelectorAll('[data-special]');
 buttons.forEach((button,i)=>{
  const source=sources[i];
  if(!source)return;
  if(button.disabled!==source.disabled)button.disabled=source.disabled;
  const text=source.lastChild.textContent;
  const timer=/^\d/.test(text)?Math.ceil(parseFloat(text))+'s':'';
  if(button.dataset.timer!==timer)button.dataset.timer=timer;
 });
}
