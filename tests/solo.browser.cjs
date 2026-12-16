const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:1050},hasTouch:true}),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  // Exercise the actual flight HUD without playing through
  // the approach again. Keep the live Pages smoke test on public controls.
  if(!process.env.GAME_URL)await p.route('**/src/main.js*',async route=>{
   const res=await route.fetch();
   const setup=`window.enterFlight=()=>{start(3,{airborne:true});endStory();};`;
   await route.fulfill({response:res,body:(await res.text())+'\n'+setup});
  });
  await p.goto(process.env.GAME_URL||'http://localhost:3000');
  await p.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:90000});
  const snap=()=>p.evaluate(()=>gameSnapshot());
  if(new URL(p.url()).searchParams.get('mode')==='solo'){
   assert(await p.locator('#squad-modal').isVisible());
   assert.equal(await p.getAttribute('[data-mode="solo"]','aria-pressed'),'true');
  }else{
   await p.click('#deploy');
   await p.click('[data-mode="solo"]');
  }
  await p.click('[data-hero="jinx"]');
  assert.equal(await p.locator('[data-hero][aria-pressed=true]').count(),1);
  assert.match(await p.locator('.solo-summary').textContent(),/Lotus kicks/);
  await p.screenshot({path:'/tmp/solo-selection.png'});
  await p.click('#squad-deploy');await p.click('#story-skip');
  let s=await snap();
  assert(s.solo);assert.equal(s.hero,'jinx');assert.equal(s.crew.length,1);
  assert.equal(s.perspective.height,180);
  assert.equal(await p.locator('[data-special]').count(),4);
  assert.doesNotMatch(await p.locator('#controls-copy').textContent(),/REVIVE/);
  await p.screenshot({path:'/tmp/solo-play.png'});
  await p.keyboard.press('x');
  await p.waitForFunction(()=>gameSnapshot().combo?.name==='Lotus kicks');
  await p.waitForFunction(()=>!gameSnapshot().combo);
  s=await snap();
  assert.equal(s.melee.counts.punch,1);assert.equal(s.melee.counts.kick,3);
  assert(s.soloCooldowns[2]>0);
  assert(await p.locator('[data-special="3"]').isDisabled());
  await p.keyboard.press('r');
  await p.waitForFunction(()=>gameSnapshot().soloCooldowns[0]>0);
  await p.waitForFunction(()=>!gameSnapshot().rolling);
  await p.click('[data-special="2"]');
  await p.waitForFunction(()=>gameSnapshot().soloCooldowns[1]>0);
  await p.keyboard.press('q');
  await p.waitForFunction(()=>gameSnapshot().specials.jinx.uses===1);
  console.log('Solo deployment, 180px stance, Q/R/T/X and Jinx’s four-hit combo passed');
  await p.click('#campaign');await p.click('[data-mission="11"]');
  await p.click('#squad-deploy');await p.click('#story-skip');
  s=await snap();assert.equal(s.crew.length,1);assert.equal(s.enemies,3);
  await p.click('[data-special="3"]');
  await p.waitForFunction(()=>gameSnapshot().melee.counts.kick>=3&&!gameSnapshot().combo);
  assert.equal((await snap()).shots,0);
  await p.click('#campaign');await p.click('[data-mission="7"]');
  await p.click('#squad-deploy');await p.click('#story-skip');
  await p.keyboard.press('e');
  await p.waitForFunction(()=>gameSnapshot().convoy?.phase==='driving');
  assert.equal((await snap()).convoy.members.length,1);
  await p.waitForFunction(()=>document.querySelector('[data-special="3"]').textContent.includes('Triple salvo'));
  await p.keyboard.press('x');
  await p.waitForFunction(()=>gameSnapshot().combatFeedback.rockets===3);
  assert((await snap()).projectiles.filter(b=>!b.enemy).every(b=>b.y===b.lane-104));
  await p.keyboard.press('r');
  await p.waitForFunction(()=>gameSnapshot().soloCooldowns[0]>0);
  if(!process.env.GAME_URL){
   await p.evaluate(()=>enterFlight());
   assert.equal((await snap()).siege.crewAboard,1);
   await p.keyboard.press('x');
   await p.waitForFunction(()=>gameSnapshot().siege.craft.missilesFired===3);
   await p.click('[data-special="0"]');
   await p.waitForFunction(()=>gameSnapshot().siege.craft.shotsFired>=6);
   await p.keyboard.press('r');await p.keyboard.press('t');
   await p.waitForFunction(()=>gameSnapshot().siege.craft.cooldowns.every(cd=>cd>0));
   console.log('Solo aircraft, Q/R/T/X controls and independent cooldowns passed');
  }
  await p.click('#campaign');await p.click('[data-mission="1"]');
  await p.setViewportSize({width:390,height:844});
  await p.tap('[data-hero="sarge"]');
  await p.tap('#squad-deploy');await p.tap('#story-skip');
  await p.tap('[data-special="3"]');
  await p.waitForFunction(()=>gameSnapshot().combo?.name==='Drill combo');
  await p.waitForFunction(()=>gameSnapshot().melee.counts.punch===4);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
  await p.tap('#squad-open');
  await p.setViewportSize({width:768,height:1024});
  assert(await p.locator('.squad-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await p.setViewportSize({width:1440,height:1050});
  await p.click('[data-mode="squad"]');
  await p.click('#squad-deploy');await p.click('#story-skip');
  assert.equal((await snap()).crew.length,3);assert.deepEqual(errors,[]);
  assert.equal(await p.locator('[data-special]').count(),3);
  await p.keyboard.press('x');
  assert.equal((await snap()).combo,null);
  console.log('Solo dojo, salvo, mobile touch combo, tablet grid and returning to squad passed');
 }finally{await browser.close()}
})();
