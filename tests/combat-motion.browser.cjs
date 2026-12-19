const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:990}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/src/main.js*',async route=>{
   const response=await route.fetch();
   await route.fulfill({response,body:await response.text()+`
    window.checkMotion=(kind)=>{
     mode='paused';
     setStage(kind==='flight'?3:1,{airborne:kind==='flight'});
     const s=state;
     s.squad=[];s.shield=0;s.damage=0;
     s.enemies=[];s.encounters=prepareEncounters([],s.stage,s.worldWidth);
     const e={sprite:5,x:1000,y:650,ground:650,hp:100,max:100,dir:-1,fire:0};
     const round={life:1,damage:10,y:550,lane:650,vx:720,rocket:true};
     if(kind==='rocket'||kind==='guns')s.enemies.push(e);
     if(kind==='rocket')s.shots.push({...round,x:e.x-10});
     if(kind==='incoming')s.shots.push({...round,enemy:true,vx:-720,x:s.x+10});
     if(kind==='mine')s.charges.push({x:880,ground:650,life:.01,radius:100,damage:15,enemy:true});
     if(kind==='grenade')s.bombs.push({life:0,x:850,y:650,vx:0,vy:0,lane:650});
     if(kind==='wreck'||kind==='tow'){
      Object.assign(e,{vehicle:true,vehicleType:'hiss',hp:1});
      if(kind==='tow'){e.vehicleType='asp';syncTransport(e);}
      s.enemies.push(e);
      s.shots.push({...round,x:e.x-10});
     }
     if(kind==='flight'){
      const r=s.encounter.rattler;
      s.encounter.projectiles.push({...round,x:r.x,y:r.y,age:0,team:'friendly',kind:'missile'});
     }
     if(kind==='guns'){keys.add('j');s.fire=0;}
     mode='playing';
     update(1/60);keys.clear();draw();
     const result={
      wrecks:s.blasts.filter(b=>b.hull).map(b=>b.hull.type),
      debris:s.blasts.reduce((n,b)=>n+b.parts.length,0),
      joe:recoilPose(s).kick,cobra:recoilPose(e).kick,
      shifted:!!document.querySelector('.game .hud').style.translate,
      count:(s.encounter?.comics||s.comicImpacts).filter(i=>i.kind==='explosion').length,
      strength:s.shock?.strength??0,
      opaque:[[0,0],[1439,0],[0,799],[1439,799]].every(([x,y])=>ctx.getImageData(x,y,1,1).data[3]===255)
     };
     mode='paused';draw();
     result.paused=!!document.querySelector('.game .hud').style.translate;
     return result;
    };
   `});
  });
  await page.goto('http://localhost:3000');
  await page.waitForFunction(()=>window.gameSnapshot?.().assetsReady,null,{timeout:90000});
  for(const id of ['deploy','squad-deploy','story-skip'])await page.click('#'+id);
  const sample=kind=>page.evaluate(kind=>checkMotion(kind),kind);
  assert(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('combustion.webp')&&r.decodedBodySize>0)));
  const gun=await sample('guns');
  assert(gun.joe>1&&gun.joe===gun.cobra&&!gun.shifted);
  for(const kind of ['rocket','incoming','mine','grenade','wreck','tow','flight']){
   const result=await sample(kind);
   console.log(kind,result.strength,result.count);
   assert(result.strength>=10&&result.shifted&&!result.paused&&result.opaque);
   const wrecks=kind==='tow'?['asp','stinger']:kind==='wreck'?['hiss']:[];
   assert.deepEqual(result.wrecks,wrecks);
   assert.equal(result.debris,wrecks.length*16);
   assert.equal(result.count,kind==='tow'?2:1);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  const reduced=await sample('grenade');
  assert(reduced.count===1&&!reduced.shifted);
  assert.deepEqual(errors,[]);
  console.log('PASS synchronized kick, explosions, covered edges, pause, reduced motion');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
