const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage();
  await page.goto('http://localhost:3000/src/roster.js');
  const result=await page.evaluate(async()=>{
   const {drawSpecialPose,specialArtReady}=await import('/src/special-art.js');
   const {ROSTER}=await import('/src/roster.js');
   await specialArtReady;
   const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
   canvas.width=1440;canvas.height=ROSTER.length*195;
   c.fillStyle='#142331';c.fillRect(0,0,canvas.width,canvas.height);
   c.font='bold 17px sans-serif';c.fillStyle='#ffcf75';
   for(const [j,hero] of ROSTER.entries()){
    c.fillText(hero.name,5,j*195+98);
    for(let n=0;n<5;n++){
     const t=[.04,.24,.51,.73,1.01][n];
     if(!drawSpecialPose(c,275+250*n,j*195+185,142,1,{hero:hero.id,specialTime:1.2-t}))throw Error(hero.id);
    }
   }
   const test=document.createElement('canvas');test.width=400;test.height=300;
   const g=test.getContext('2d',{willReadFrequently:true});
   for(const h of ROSTER)for(const dir of [1,-1]){
    const hashes=new Set();
    for(let i=0;i<24;i++){
     g.clearRect(0,0,400,300);
     drawSpecialPose(g,200,255,160,dir,{hero:h.id,specialTime:1.2-i*.05});
     const pixels=g.getImageData(0,0,400,300).data;
     let area=0,hash=1;
     for(let k=3;k<pixels.length;k+=4)if(pixels[k]>190){area++;hash=(31*hash+k)|0;}
     if(area<1500)throw Error(h.id+' frame '+i+' only '+area+' pixels');
     hashes.add(hash);
    }
    if(hashes.size<2)throw Error(h.id+' static');
   }
   return canvas.toDataURL();
  });
  assert(result.startsWith('data:image/png'));
  fs.writeFileSync('/workspace/special-poses.png',Buffer.from(result.split(',')[1],'base64'));
  console.log('All 13 specials rendered in both directions');
 }finally{await browser.close();}
})();
