const {chromium}=require('playwright');const assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:3000';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Source-only fixtures keep setup out of the shipped game API.
 await page.route('**/src/main.js*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text())+`\nwindow.beltFixture=(kind)=>{if(kind==='bosses'){state.x=2850;state.camera=2170;for(const m of state.squad)m.x=state.x;state.hp=100;state.shield=999;state.encounters.total=0;state.encounters.cue=0;state.encounters.queue=[];state.encounters.lock=null;for(const e of state.enemies){if(!e.boss)e.hp=0;else{e.x=e.sprite===21?2250:3450;e.ground=e.sprite===21?570:690;e.y=e.ground;e.hp=e.max=99999;e.jumpTimer=1.4;e.specialTimer=12;e.fire=1;}}}else if(kind==='clear'){for(const e of state.encounters.active)e.hp=0;}};`});});
 await page.goto(base);await page.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:60000});
 await page.locator('#deploy').click();await page.locator('#squad-deploy').click();await page.locator('#story-skip').click();
 await page.waitForFunction(()=>gameSnapshot().encounters?.wave===1);let s=await page.evaluate(()=>gameSnapshot());assert(s.targets.some(e=>e.side<0)&&s.targets.some(e=>e.side>0));assert(s.encounters.locked);await page.waitForTimeout(2400);s=await page.evaluate(()=>gameSnapshot());assert(s.targets.some(e=>e.x<s.x)&&s.targets.some(e=>e.x>s.x));await page.screenshot({path:'/workspace/joe-both-sides-ambush.png'});
 await page.keyboard.down('w');await page.waitForFunction(()=>gameSnapshot().ground===500);await page.keyboard.up('w');const rear=await page.evaluate(()=>gameSnapshot().perspective);await page.screenshot({path:'/workspace/joe-depth-background.png'});await page.keyboard.down('s');await page.waitForFunction(()=>gameSnapshot().ground===745);await page.keyboard.up('s');const front=await page.evaluate(()=>gameSnapshot().perspective);assert.equal(front.height,rear.height);await page.screenshot({path:'/workspace/joe-depth-foreground.png'});await page.keyboard.press(' ');await page.waitForTimeout(130);assert.equal((await page.evaluate(()=>gameSnapshot().perspective)).scale,front.scale);
 await page.evaluate(()=>beltFixture('clear'));await page.waitForFunction(()=>!gameSnapshot().encounters.locked);const x=(await page.evaluate(()=>gameSnapshot())).x;await page.keyboard.down('d');await page.waitForTimeout(800);await page.keyboard.up('d');assert((await page.evaluate(()=>gameSnapshot())).x>x);console.log('PASS bilateral entrances, inward movement, foreground/background size, jump scale and clear-to-advance');
 await page.locator('#campaign').click();await page.locator('[data-mission="8"]').click();await page.locator('#squad-deploy').click();await page.locator('#story-skip').click();
 // Capture every rendered pose from the start of the approach. After a
 // boss closes the gap it can be standing, airborne or in a melee attack.
 const frames=await page.evaluate(async()=>{
  beltFixture('bosses');
  const seen={21:new Set(),22:new Set()};
  const start=performance.now();
  do{
   await new Promise(resolve=>requestAnimationFrame(resolve));
   const {samples}=gameSnapshot().characterRenderer;
   for(const id of [21,22])if(samples[id])seen[id].add(samples[id].frame);
  }while(performance.now()-start<7500);
  return {21:[...seen[21]],22:[...seen[22]]};
 });
 s=await page.evaluate(()=>gameSnapshot());
 for(const index of [21,22]){
  assert(frames[index].length>=4,'Expected a running stride for '+index+', saw '+frames[index]);
  assert(s.characterRenderer.actionSamples[index]?.calls>0);
  const e=s.bosses.find(e=>e.sprite===index);
  assert(e.motionCounts.run>0&&e.motionCounts.jump>0&&e.motionCounts.flip>0);
 }
 await page.screenshot({path:'/workspace/joe-cobrala-full-body-motion.png'});assert.deepEqual(errors,[]);console.log('PASS Pythona and Nemesis: multiple full-body run frames and visible flip poses, no browser errors');await page.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await mobile.goto(base);await mobile.waitForFunction(()=>window.gameSnapshot?.().assetsReady);await mobile.locator('#deploy').tap();await mobile.locator('#squad-deploy').tap();await mobile.locator('#story-skip').tap();await mobile.waitForFunction(()=>gameSnapshot().encounters?.wave===1);await mobile.screenshot({path:'/workspace/joe-belt-scroll-mobile.png'});assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));console.log('PASS mobile deployment, ambush and layout');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
