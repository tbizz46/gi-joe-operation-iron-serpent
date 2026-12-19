const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1366,height:930},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await p.goto(process.env.GAME_URL||'http://localhost:3000',{timeout:90000});
  await p.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:100000});
  const snap=()=>p.evaluate(()=>gameSnapshot());
  const wait=fn=>p.waitForFunction(fn,null,{timeout:9500});
  const deploy=async(stage,id)=>{
   await p.click('#campaign');
   await p.click('[data-mission="'+stage+'"]');
   await p.click('[data-mode=solo]');
   await p.click('[data-hero="'+id+'"]');
   await p.click('#squad-deploy');await p.click('#story-skip');
   assert.equal((await snap()).hero,id);
   assert.match(await p.textContent('#ops-goal'),/Bonus/);
  };
  for(const [stage,id] of [[1,'snake'],[10,'jinx']]){
   await deploy(stage,id);
   assert.equal(await p.textContent('[data-key=f]'),'SWORD');
   assert.equal(await p.textContent('[data-key=v]'),'STAR');
   await p.keyboard.down('ArrowRight');
   await wait(()=>gameSnapshot().x>710);
   await p.keyboard.up('ArrowRight');
   await p.keyboard.press('v');
   await wait(()=>gameSnapshot().stars.some(star=>!star.enemy));
   await wait(()=>gameSnapshot().melee.counts.hits>0);
   await p.keyboard.down('f');
   await wait(()=>gameSnapshot().melee.active?.kind==='sword');
   await p.keyboard.up('f');
   await wait(()=>!gameSnapshot().melee.active);
   const before=await snap();
   assert.equal(before.grenades,3);
   await p.keyboard.down('j');
   await p.waitForFunction(ammo=>gameSnapshot().weapon.ammo.rifle<ammo,before.weapon.ammo.rifle,{timeout:5000});
   await p.keyboard.up('j');await p.keyboard.press('k');
   await wait(()=>gameSnapshot().grenades===2);
   console.log('PASS',id,'field star hit, sword, rifle and grenade');
  }
  await p.setViewportSize({width:740,height:390});
  await p.locator('[data-key=v]').tap();
  await wait(()=>gameSnapshot().melee.counts.star>=2);
  await wait(()=>!gameSnapshot().melee.active);
  await p.locator('[data-key=f]').tap();
  await wait(()=>gameSnapshot().melee.counts.sword>=2);
  console.log('PASS touch weapons');
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
