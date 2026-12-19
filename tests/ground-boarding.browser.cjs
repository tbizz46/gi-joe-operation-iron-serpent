const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:980},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL||'http://localhost:3000',{timeout:90000});
  await page.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:90000});
  const snapshot=()=>page.evaluate(()=>gameSnapshot());
  for(const [stage,types] of [[7,['vamp','mobat','ram']],[9,['vamp','mobat','awe']],[7,['vamp']]]){
   const solo=types.length===1;
   if(solo)await page.setViewportSize({width:390,height:844});
   await page.click('#campaign');
   await page.click('[data-mission="'+stage+'"]');
   if(solo)await page.tap('[data-mode="solo"]');
   await page.click('#squad-deploy');await page.click('#story-skip');
   if(solo)await page.tap('#board-touch');
   else await page.keyboard.press('e');
   await page.waitForFunction(()=>gameSnapshot().convoy?.phase==='boarding');
   await page.waitForFunction(()=>gameSnapshot().convoy?.entries?.duke?.progress>.08);
   if(!solo){
    await page.keyboard.press('p');
    const paused=await snapshot();assert.equal(paused.mode,'paused');
    await page.waitForTimeout(250);
    assert.deepEqual((await snapshot()).convoy,paused.convoy);
    await page.keyboard.press('p');
    await page.waitForFunction(()=>gameSnapshot().convoy?.entries?.snake?.progress>.38);
    const boarding=await snapshot();
    assert.equal(boarding.convoy.crewAboard,1);
    assert(boarding.convoy.entries.scarlett.progress>0);
   }
   await page.waitForFunction(()=>gameSnapshot().convoy?.phase==='driving');
   const s=await snapshot();
   assert.equal(s.convoy.crewAboard,types.length);
   assert.deepEqual(s.convoy.members.map(m=>m.type),types);
   assert(s.convoy.members.every(m=>m.mounted));
   await page.keyboard.down('d');
   await page.waitForFunction(x=>gameSnapshot().x>x+15,s.x);
   await page.keyboard.up('d');
   if(solo){
    assert.equal(await page.textContent('#board-touch'),'EXIT');
    await page.tap('#board-touch');
   }else if(stage===9)await page.click('#boarding-prompt');
   else await page.keyboard.press('e');
   await page.waitForFunction(()=>gameSnapshot().convoy?.phase==='exiting');
   await page.waitForFunction(()=>gameSnapshot().convoy?.entries?.duke?.progress<.7);
   if(!solo){
    await page.keyboard.press('p');
    const frozen=await snapshot();
    assert.equal(frozen.mode,'paused');
    await page.waitForTimeout(230);
    assert.deepEqual((await snapshot()).convoy,frozen.convoy);
    await page.keyboard.press('p');
    await page.keyboard.press('e'); // extra tap cannot reverse a partial exit
   }
   await page.waitForFunction(()=>gameSnapshot().convoy?.phase==='parked');
   const foot=await snapshot();
   assert(foot.convoy.members.every(m=>!m.mounted));
   assert.equal(foot.convoy.crewAboard,0);
   assert(foot.convoy.spots[0].x>s.x+14);
   await page.keyboard.down('d');
   await page.waitForFunction(x=>gameSnapshot().x>x+20,foot.x);
   await page.keyboard.up('d');
   assert.deepEqual((await snapshot()).convoy.spots,foot.convoy.spots);
   if(solo)await page.tap('#board-touch');
   else await page.keyboard.press('e');
   await page.waitForFunction(()=>gameSnapshot().convoy?.phase==='driving');
   const reboard=await snapshot();
   assert(reboard.convoy.members.every(m=>m.mounted));
   assert.deepEqual(reboard.convoy.members.map(m=>m.type),types);
   assert.equal(reboard.x,foot.convoy.spots[0].x);
   console.log('PASS',solo?'Touch solo':'Desktop squad',types.join(' / '),'board, drive, exit, walk, reboard');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
