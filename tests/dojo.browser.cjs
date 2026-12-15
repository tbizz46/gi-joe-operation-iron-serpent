const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:980}}),errors=[];
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 await p.goto(process.env.GAME_URL||'http://localhost:3000');
 await p.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:90000});
 const snap=()=>p.evaluate(()=>gameSnapshot());
 await p.click('#campaign');await p.click('[data-mission="11"]');
 for(const id of ['duke','scarlett','snake','snake','jinx','sarge'])await p.click('[data-hero="'+id+'"]');
 await p.click('#squad-deploy');await p.click('#story-skip');
 let s=await snap();assert.equal(s.enemies,5);assert.equal(s.targets.filter(e=>e.name==='DOJO NINJA').length,2);assert.equal(s.bosses[0].power,'shadow');
 await p.screenshot({path:'/workspace/dojo-start.jpg'});
 await p.keyboard.press('n');await p.keyboard.press('r');
 await p.waitForFunction(()=>gameSnapshot().crew.filter(a=>a.smoke>0).length===2);
 await p.screenshot({path:'/workspace/dojo-smoke.jpg'});
 await p.keyboard.down('j');await p.keyboard.down('k');
 await p.waitForFunction(()=>gameSnapshot().bosses[0]?.smokeUses>0);
 await p.waitForTimeout(2400);
 s=await snap();console.log(s.bosses,s.targets.map(e=>e.motionCounts),s.melee,s.shots,s.grenades);
 assert.equal(s.shots,0);assert.equal(s.grenades,3);assert(s.targets[0].motionCounts.flip>0);
 await p.screenshot({path:'/workspace/dojo-fight.jpg'});
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})();
