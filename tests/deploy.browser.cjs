// Regression checks for deployment after delayed or failed artwork loads.
// Requires Playwright and Chromium in the execution environment.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:3000';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  for(const asset of ['run19.png','run21.png','run22.png','action4.png','rattler.png','hero-kick.png','punch-a.png','punch-b.png','punch-c.png','cobra-details.png','cobra-gliders.png','biological-fx.png','nemesis-flight.png','assault-vehicles.png','health-pack.png','crimson-cast.png','crimson-tower.png','crew-drivers.png','crew-riders.png','vehicle-operators.png','hover-wash.png'].filter(a=>!process.env.DELAY_ASSET||a===process.env.DELAY_ASSET)){
   const page=await browser.newPage({viewport:{width:1536,height:1024}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   let release;const gate=new Promise(resolve=>release=resolve);
   await page.route(`**/assets/${asset}`,async route=>{await gate;await route.continue();});
   await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof gameSnapshot==='function');
   await page.locator('#deploy').click();await page.waitForTimeout(500);
   assert(await page.locator('#squad-deploy').isDisabled());assert.match(await page.locator('#squad-deploy').innerText(),/LOADING/);
   // Selection remains editable while the final asset is pending.
   await page.locator('[data-hero="duke"]').click();await page.locator('[data-hero="doc"]').click();
   release();await page.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:60000});
   await page.waitForFunction(()=>!document.getElementById('squad-deploy').disabled);
   assert.match(await page.locator('#squad-message').innerText(),/READY/);
   await page.locator('#squad-deploy').click();await page.waitForFunction(()=>gameSnapshot().mode==='cutscene');await page.locator('#story-skip').click();await page.waitForFunction(()=>gameSnapshot().mode==='playing');
   assert.deepEqual((await page.evaluate(()=>gameSnapshot())).selectedSquad,['scarlett','snake','doc']);
   assert(await page.locator('#squad-modal').evaluate(el=>el.classList.contains('hidden')));assert.deepEqual(errors,[]);
   console.log(`PASS ${asset}: button unlocks after late asset and deploys the selected squad`);await page.close();
  }
  {
   const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base);await page.waitForFunction(()=>window.gameSnapshot?.().assetsReady);await page.locator('#deploy').tap();
   await page.locator('[data-hero="snake"]').tap();assert(await page.locator('#squad-deploy').isDisabled());await page.locator('[data-hero="jinx"]').tap();
   await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Storage full','QuotaExceededError');};});
   await page.locator('#squad-deploy').scrollIntoViewIfNeeded();await page.screenshot({path:'/workspace/deploy-selected-squad-fixed-mobile.png'});
   await page.locator('#squad-deploy').tap();await page.waitForFunction(()=>gameSnapshot().mode==='cutscene');await page.locator('#story-skip').click();await page.waitForFunction(()=>gameSnapshot().mode==='playing');assert.equal((await page.evaluate(()=>gameSnapshot())).squad[1].hero,'jinx');assert.deepEqual(errors,[]);
   console.log('PASS mobile: exactly-three validation, touch deploy, and storage-save failure do not block gameplay');await page.close();
  }
  {
   const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/assets/run19.png',route=>route.abort());
   await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof gameSnapshot==='function');await page.locator('#deploy').click();await page.waitForFunction(()=>gameSnapshot().assetError!==null);
   assert.equal(await page.locator('#squad-deploy').isDisabled(),false);assert.match(await page.locator('#squad-deploy').innerText(),/RELOAD GAME/);assert.match(await page.locator('#squad-message').innerText(),/could not load/);
   await page.unroute('**/assets/run19.png');await page.locator('#squad-deploy').click();await page.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:60000});await page.locator('#deploy').click();await page.locator('#squad-deploy').click();await page.waitForFunction(()=>gameSnapshot().mode==='cutscene');await page.locator('#story-skip').click();await page.waitForFunction(()=>gameSnapshot().mode==='playing');assert.deepEqual(errors,[]);
   console.log('PASS artwork failure: clear retry state reloads and restores working deployment');await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
