const{chromium}=require('playwright');const assert=require('node:assert/strict');
const base=process.env.GAME_URL||'http://127.0.0.1:3000';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const p=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/src/main.js*',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text())+`\n// Use the actual barrel height of the stationary fixture at discharge.
 window.trooperLaunchY=()=>{
  const actor={...state.enemies[0]};
  registerShot(actor,'rifle');
  return gunMuzzle(actor,'rifle').y;
 };
 window.perspectiveFixture=kind=>{mode='playing';gameAudio.pause(false);keys.clear();state.enemies=[];Object.assign(state.encounters,{total:0,queue:[],active:[],cue:0,lock:null});Object.assign(state,{x:560,y:745,ground:745,vy:0,air:0,rollTime:0,damage:0,shield:0,hp:100,camera:0,shots:[],drops:[],particles:[],comicImpacts:[],hitTime:0,hitCount:0,impactSerial:0});state.squad.forEach(a=>a.hidden=true);if(kind==='gallery'){state.ground=500;state.y=500;state.squad.forEach((a,i)=>Object.assign(a,{x:560,y:i?745:650,ground:i?745:650,hidden:false,run:0,air:0,rollTime:0,vy:0,duck:false}));state.drops=[500,650,745].map((ground,i)=>({...createDrop({x:1000,ground},i+1),kind:'heavy'}));state.shots=[500,650,745].map(lane=>({x:800,y:lane-104,lane,vx:1250,life:10}));mode='paused';}if(kind==='depth-shot'){state.x=350;state.shield=999;state.enemies=[{name:'TARGET',sprite:5,x:1000,y:620,ground:620,hp:10000,max:10000,scriptedMotion:true,fire:0,fireInterval:.3}];}if(kind==='player-hit'){state.x=650;shoot(600,645,1,true,7,745);}if(kind==='pickup'){state.camera=320;state.x=1000;state.drops=[{...createDrop({x:1000,ground:500},1),kind:'heavy'}];}if(kind==='gallery')radio('DISTANCE CHECK · CHARACTERS / BULLETS / WEAPONS');updateHud();};`});});
 await p.goto(base);await p.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:60000});await p.locator('#deploy').click();await p.locator('#squad-deploy').click();await p.locator('#story-skip').click();
 await p.evaluate(()=>perspectiveFixture('gallery'));await p.waitForTimeout(150);await p.screenshot({path:'/workspace/joe-shared-perspective.png'});let s=await p.evaluate(()=>gameSnapshot());assert(s.drops.every(d=>d.screen.scale===1));assert.equal(s.drops[0].screen.scale,s.projectiles[0].screen.scale);assert.equal(s.drops[2].screen.scale,s.projectiles[2].screen.scale);
 await p.evaluate(()=>perspectiveFixture('depth-shot'));
 await p.keyboard.press('z');
 await p.keyboard.down('j');
 await p.waitForFunction(()=>gameSnapshot().projectiles.some(b=>!b.enemy&&b.x>1050));
 s=await p.evaluate(()=>gameSnapshot());
 assert.equal(s.targets[0].hp,10000);
 assert.equal(s.targets[0].aimAngle,0);
 assert.equal(s.aim.angle,0);
 assert(s.projectiles.some(b=>b.enemy));
 const launchY=await p.evaluate(()=>trooperLaunchY());
 for(const b of s.projectiles){
  assert.equal(b.vlane,0);
  assert.equal(b.lane,b.enemy?620:745);
  if(b.enemy)assert.equal(b.y,launchY);
  else assert(Math.abs(b.lane-b.y-120)<12);
 }
 await p.keyboard.down('w');
 await p.waitForFunction(()=>gameSnapshot().ground<=626);
 await p.keyboard.up('w');
 await p.waitForFunction(()=>gameSnapshot().impacts.some(i=>i.word==='POW!'));
 await p.keyboard.up('j');
 s=await p.evaluate(()=>gameSnapshot());
 assert(s.targets[0].hp<10000);
 assert.equal(s.impacts[0].ground,620);
 await p.screenshot({path:'/workspace/joe-depth-bullet-pow.png'});
 await p.evaluate(()=>perspectiveFixture('player-hit'));await p.waitForFunction(()=>gameSnapshot().health===93&&gameSnapshot().combatFeedback.hitTime>0);s=await p.evaluate(()=>gameSnapshot());assert(s.impacts.some(i=>i.word==='POW!'&&i.ground===745));await p.screenshot({path:'/workspace/joe-player-cartoon-pow.png'});
 await p.evaluate(()=>perspectiveFixture('pickup'));await p.waitForTimeout(150);s=await p.evaluate(()=>gameSnapshot());const before=s.pickups,front=s.perspective.screen;assert.equal(s.drops.length,1);await p.keyboard.down('w');await p.waitForFunction(n=>gameSnapshot().pickups>n,before);await p.keyboard.up('w');s=await p.evaluate(()=>gameSnapshot());assert(s.ground<524);assert.equal(s.weapon.weapon,'heavy');assert(s.perspective.screen.x===front.x&&s.perspective.screen.y<front.y);assert.equal(s.perspective.scale,1);assert.equal(s.drops.length,0);assert.deepEqual(errors,[]);console.log('PASS shared character/bullet/pickup depth, straight shots for both teams, manual lane alignment, actual enemy and player POW reactions, collection only after approaching the pickup lane; no browser errors');await p.close();
 const m=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await m.goto(base);await m.waitForFunction(()=>window.gameSnapshot?.().assetsReady);await m.locator('#deploy').tap();await m.locator('#squad-deploy').tap();await m.locator('#story-skip').tap();await m.screenshot({path:'/workspace/joe-perspective-mobile.png'});assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));console.log('PASS mobile deployment and perspective layout');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
