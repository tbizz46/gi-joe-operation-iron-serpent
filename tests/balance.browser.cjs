const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try {
  const p=await browser.newPage({viewport:{width:1440,height:980}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.GAME_URL||'http://localhost:3000');
  await p.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:90000});
  await p.click('#campaign');
  await p.click('[data-mission="2"]');
  assert.equal(await p.locator('[data-hero]').count(),13);
  for(const id of ['duke','scarlett','snake','sarge','doc','gungho'])await p.click('[data-hero="'+id+'"]');
  await p.click('#squad-deploy');
  await p.click('#story-skip');
  const s=await p.evaluate(()=>gameSnapshot());
  assert.equal(s.hero,'sarge');
  assert.deepEqual(s.crew.map(a=>a.hp),[125,125,125]);
  assert.equal(s.bosses.find(a=>a.power==='bludd').hp,1260);
  await p.keyboard.press('q');
  await p.keyboard.down('d');
  await p.keyboard.down('j');
  await p.waitForFunction(()=>gameSnapshot().specials.sarge.uses===1);
  await p.waitForTimeout(800);
  assert.deepEqual(errors,[]);
  console.log('Sergeant Slaughter deployed with Doc and Gung-Ho, HP and Major Bludd verified, Hold the Line activated.');
 }finally{await browser.close()}
})();
