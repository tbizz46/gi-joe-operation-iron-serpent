const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.GAME_URL||'http://localhost:3000',{timeout:90000});
  await p.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:110000});
  const deploy=async(stage)=>{
   await p.click('#campaign');await p.click('[data-mission="'+stage+'"]');
   await p.click('#squad-deploy');await p.click('#story-skip');
  };
  const guide=p.locator('#move-guide');
  const actions=()=>guide.locator('div:first-child span').allTextContents();
  const fits=async()=>{
   const rect=await guide.boundingBox(),size=p.viewportSize();
   assert(rect&&rect.x>=0&&rect.y>=0&&rect.x+rect.width<=size.width+1&&rect.y+rect.height<=size.height+1);
  };
  await deploy(1);
  await fits();
  assert.deepEqual((await actions()).slice(3),['L / Shift Roll','J Fire','K Grenade','F Punch','V Kick']);
  await guide.locator('[data-ability="0"]').click();
  await p.waitForFunction(()=>gameSnapshot().specials.duke.uses===1);
  await p.keyboard.press('3');
  await p.waitForFunction(()=>gameSnapshot().hero==='snake');
  assert.deepEqual((await actions()).slice(-2),['F Sword swing','V Throw star']);
  await p.keyboard.press('g');
  assert.equal(await guide.locator('button kbd').first().textContent(),'W');
  await p.keyboard.press('k');
  await p.waitForFunction(()=>gameSnapshot().grenades===2);
  await p.waitForTimeout(1400);
  await deploy(11);
  assert.deepEqual((await actions()).slice(-4),['J Punch','K Kick','F Sword swing','V Throw star']);
  await p.setViewportSize({width:740,height:390});await fits();
  await p.setViewportSize({width:390,height:844});
  for(const [key,label] of [['j','J'],['k','K'],['f','F'],['v','V'],['Shift','L']]){
   const b=p.locator('.action-pad [data-key="'+key+'"]');
   assert(await b.isVisible());
   assert.equal(await b.evaluate(n=>getComputedStyle(n,'::before').content),JSON.stringify(label));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS action guide, clickable special, leader handoff, mouse keys, grenade, dojo and mobile labels');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
