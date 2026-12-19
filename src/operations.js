// Campaign records and secondary objectives, independent of the renderer.
export const levels = {
  recruit: {incoming:.58, health:.86, points: .8},
  veteran: {incoming:.93, health:1.05, points:1},
  elite: {incoming:1.08, health:1.24, points:1.5}
};
export const assignments = {
  11:['Claim dojo seals','collect'],
  1:['Recover patrol orders','collect'], 4:['Tap swamp transmitters','hold'],
  2:['Disable security relays','hold'], 10:['Seize vault keys','collect'],
  5:['Sabotage supply caches','hold'], 6:['Recover cipher fragments','collect'],
  3:['Mark landing zones','hold'], 7:['Intercept cargo','collect'],
  8:['Sample spore clusters','collect'], 9:['Jam the chariot signal','hold']
};
export function readRecord(storage){
  try {
    const v=JSON.parse(storage.getItem('iron-serpent-v2'));
    if(v && Object.hasOwn(levels,v.level) && typeof v.medals==='object' && v.medals)
      return {level:v.level,medals:v.medals,next:Object.hasOwn(assignments,v.next)?Number(v.next):null};
  }catch{}
  return {level:'veteran',medals:{},next:null};
}
export function beginOperation(s,level){
  const rules=levels[level], [title,kind]=assignments[s.stage];
  for(const e of s.enemies)e.hp=e.max=Math.round(e.max*rules.health*(s.solo?(e.boss?.68:.8):1));
  if(s.encounter){
    s.encounter.incoming=rules.incoming*(s.solo?.72:1);
    const r=s.encounter.rattler;
    r.hp=r.max=Math.round(r.max*rules.health*(s.solo?.7:1));
  }
  const end=Math.min(s.worldWidth-400, s.stage===3?2850:s.worldWidth*.67);
  s.op={level,title,kind,start:s.elapsed,base:s.score,chain:0,until:0,peak:0,count:0,
    points:[.07,.48,.93].map((f,i)=>({x:670+(end-670)*f,ground:[590,695,635][i],progress:0}))};
}
export function award(s,base){
  const o=s.op;
  o.chain=s.elapsed<o.until?Math.min(5,o.chain+1):1;
  o.peak=Math.max(o.peak,o.chain);
  o.until=s.elapsed+3.5;
  s.score+=Math.round(base*(1+(o.chain-1)*.25)*levels[o.level].points);
}
export function capture(s,dt){
  const o=s.op;
  if(s.hidden||s.hp<=0||s.death||s.air>5||s.convoy&&!s.convoy.deployed&&!s.mounted)return false;
  for(const p of o.points){
    if(p.progress>=1)continue;
    if(Math.abs(p.x-s.x)>68||Math.abs(p.ground-s.ground)>34){p.progress=0;continue;}
    p.progress=o.kind==='collect'?1:Math.min(1,p.progress+dt/1.2);
    if(p.progress===1){
      if(s.solo)s.soloCooldowns=s.soloCooldowns.map(cd=>Math.max(0,cd-5));
      o.count++;s.score+=Math.round(750*levels[o.level].points);
      for(const a of [s,...s.squad]){
        if(a.hp<=0||a.death)continue;
        const l=s.loadouts[a.hero];
        if(s.stage!==11)l.ammo.rifle=Math.min(600,l.ammo.rifle+30);
        l.specialCooldown=Math.max(0,l.specialCooldown-5);
      }
      return true;
    }
  }
  return false;
}
export function recordClear(s,record,next){
  const o=s.op,stars=1+Number(o.count===3)+Number([s,...s.squad].every(a=>a.hp>0&&!a.death));
  const old=record.medals[s.stage]||{};
  record.medals[s.stage]={stars:Math.max(stars,old.stars||0),score:Math.max(s.score-o.base,old.score||0)};
  record.next=next;
  return stars;
}

export function focusCandidates(s){
  return s.enemies.filter(e=>e.hp>0&&!e.smokeTime&&!e.reserve&&!e.hidden&&!e.death&&
    e.x>=s.camera&&e.x<=s.camera+1440&&Math.abs(e.x-s.x)<1150);
}
export function cycleFocus(s){
  const all=focusCandidates(s);
  s.focus=all[all.indexOf(s.focus)+1]||null;
  return s.focus;
}
