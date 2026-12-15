const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/src/main.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+`
    window.wound=()=>{state.squad[1].hp=35;state.hp=80;updateHud()};
    window.checkBonus=()=>{
     const e={x:500,y:650,ground:650,hp:500,sprite:5};
     hitEnemy(e,50,500,600);
     return [hurtOperative(state,25),state.hp,state.squad[1].hp,e.hp];
    };`});
  });
  await page.goto('http://localhost:3000');
  await page.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:90000});
  for(const id of ['deploy','squad-deploy','story-skip'])await page.click('#'+id);
  await page.evaluate(()=>window.wound());
  assert.equal(await page.locator('[data-special="0"] small').textContent(),'COMEBACK');
  await page.keyboard.press('q');
  await page.waitForFunction(()=>gameSnapshot().specials.duke.uses===1);
  assert.deepEqual(await page.evaluate(()=>window.checkBonus()),[false,120,75,400]);
  assert.deepEqual(errors,[]);
  console.log('PASS Q comeback, squad HP, shield and double damage');
 }finally{await browser.close()}
})();
