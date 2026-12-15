const{chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const p=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[],bad=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)bad.push(r.url());});
 await p.route('**/src/main.js*',async route=>{const r=await route.fetch();await route.fulfill({response:r,body:(await r.text())+`\nwindow.graphicsFixture={pose(lane=500){state.enemies=[{sprite:26,x:1000,y:lane,ground:lane,hp:10000,max:10000,stun:999,fire:999}];state.encounters=prepareEncounters([],1,state.worldWidth);state.shield=999;},empty(){state.enemies=[{sprite:5,x:100000,y:650,ground:650,hp:10000,max:10000,reserve:true}];state.encounters=prepareEncounters([],state.stage,state.worldWidth);},air(){start(3,{airborne:true});endStory();state.encounter.craft.protection=999;state.encounter.rattler.gunTimer=state.encounter.rattler.missileTimer=999;},images(){return images;}};`});});
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:3000');await p.waitForFunction(()=>gameSnapshot().assetsReady,null,{timeout:90000});
 async function mission(n){await p.locator('#campaign').click();await p.locator('[data-mission="'+n+'"]').click();await p.locator('#squad-deploy').click();await p.locator('#story-skip').click();}
 await mission(1);await p.evaluate(()=>graphicsFixture.pose());
 for(const key of ['d','a','w','s']){await p.keyboard.down(key);await p.keyboard.down('j');await p.waitForTimeout(400);await p.keyboard.up(key);await p.keyboard.up('j');const s=await p.evaluate(()=>gameSnapshot());assert(s.animation.run>0);assert.equal(s.facing,1);}
 await p.screenshot({path:'/workspace/graphics-aim-combat.png'});
 const pictures=await p.evaluate(async()=>{
  const {drawLandVehicle}=await import('/src/expansion-art.js'),{vehicleCrewStatus}=await import('/src/vehicle-crew.js'),{drawAimedSprite}=await import('/src/target-pose.js'),{drawCharacter}=await import('/src/character-animation.js');
  const cast=graphicsFixture.images(),out={},c=document.createElement('canvas');c.width=1400;c.height=850;const g=c.getContext('2d');g.fillStyle='#15231e';g.fillRect(0,0,c.width,c.height);
  for(const [row,id]of ['duke','scarlett','snake'].entries())for(const [col,type]of ['vamp','mobat','ram','awe'].entries()){
   const x=col*350+175,y=row*280+240;drawLandVehicle(g,x,y,{type,crewHero:id,scale:1,time:0,wheelTravel:25});g.fillStyle='white';g.font='16px sans-serif';g.fillText(id+' / '+type,x-110,y+25);
  }out.vehicles=c.toDataURL();
  c.width=1400;c.height=650;g.fillStyle='#15231e';g.fillRect(0,0,c.width,c.height);
  for(let row=0;row<3;row++)for(let col=0;col<6;col++){
   const dir=col<3?1:-1,delta=[-160,0,160][col%3],x=col*230+115,y=row*210+185,id=[0,1,2][row];
   drawCharacter(g,cast['a'+id],id,x,y,160,dir,{x:600,y:650,ground:650,worldGround:650,dir,moveDir:-dir,run:1,depthScale:160/155,aim:{x:600+dir*500,y:550+delta,ground:650},pose:{duration:.7,cycle:.22},clock:0});
  }out.poses=c.toDataURL();
  // A solid connected diagnostic body must remain connected at every aim
  // angle. This catches the old waist gap and separate mirrored-leg transform.
  const synthetic=document.createElement('canvas');synthetic.width=120;synthetic.height=240;const s=synthetic.getContext('2d');s.fillStyle='white';s.fillRect(35,0,50,240);
  const connected=[];
  for(const dir of [-1,1])for(const targetY of [390,560,760]){
   const d=document.createElement('canvas');d.width=300;d.height=340;const a=d.getContext('2d');a.translate(150,290);a.scale(dir,1);drawAimedSprite(a,synthetic,-60,-240,120,240,{x:600,y:650,ground:650,dir,moveDir:-dir,run:1,depthScale:240/155,aim:{x:600+dir*450,y:targetY,ground:650}});
   const pix=a.getImageData(0,0,300,340).data;let gap=false;for(let y=65;y<280;y++){let hits=0;for(let x=0;x<300;x++)if(pix[(y*300+x)*4+3]>100)hits++;if(!hits)gap=true;}connected.push(!gap);
  }out.connected=connected;out.status=vehicleCrewStatus();return out;
 });
 assert(pictures.connected.every(Boolean));assert.equal(pictures.status.drivers,13);assert.equal(pictures.status.riders,13);
 for(const n of ['vehicles','poses'])fs.writeFileSync('/workspace/graphics-'+n+'.png',Buffer.from(pictures[n].split(',')[1],'base64'));
 await mission(7);await p.evaluate(()=>graphicsFixture.empty());await p.keyboard.press('e');await p.waitForFunction(()=>gameSnapshot().convoy.phase==='driving');await p.keyboard.down('d');await p.waitForTimeout(550);await p.keyboard.up('d');await p.screenshot({path:'/workspace/graphics-convoy.png'});assert((await p.evaluate(()=>gameSnapshot())).convoy.members.every(a=>a.mounted));
 await p.evaluate(()=>graphicsFixture.air());await p.keyboard.down('j');await p.waitForTimeout(400);await p.keyboard.up('j');assert.equal((await p.evaluate(()=>gameSnapshot())).siege.phase,'flight');await p.screenshot({path:'/workspace/graphics-aircrew.png'});
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);console.log('PASS connected silhouette, four movement directions, seated driver/rider artwork for all 12 heroes, ground convoy, Tomahawk crew and clean browser assets');
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await mobile.goto(process.env.GAME_URL||'http://127.0.0.1:3000');await mobile.waitForFunction(()=>gameSnapshot().assetsReady);await mobile.locator('#campaign').tap();await mobile.locator('[data-mission="7"]').tap();await mobile.locator('#squad-deploy').tap();await mobile.locator('#story-skip').tap();await mobile.locator('[data-key="e"]').tap();await mobile.waitForFunction(()=>gameSnapshot().convoy.phase==='driving');await mobile.screenshot({path:'/workspace/graphics-mobile.png'});assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));console.log('PASS mobile vehicle deployment');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
