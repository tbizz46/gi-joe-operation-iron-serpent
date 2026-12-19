// Five main paint values plus deep contour ink and a narrow specular band.
// The short ramps retain antialiasing where the light crosses a fold.
const values=[7,24,49,84,127,175,214,244];
const breaks=[15,37,67,107,148,199,233];
const tones=Float32Array.from({length:256},(_,y)=>{
 let band=0;
 while(band<breaks.length&&y>breaks[band]+4)band++;
 const t=Math.max(0,Math.min(1,(y-breaks[band]+4)/8));
 const paint=band===breaks.length?values[band]:values[band]+t*(values[band+1]-values[band]);
 return paint*.85+y*.15;
});

// Shade the intact silhouette before cutting the joints. Never outline a
// thigh, sleeve or boot separately, which would expose the moving seams.
export function shadeFigure(data,w,h){
 const light=new Uint8Array(w*h);
 for(let i=0,j=0;i<light.length;i++,j+=4)
  light[i]=(data[j]*54+data[j+1]*183+data[j+2]*19)>>8;
 const r=Math.max(1,Math.round(h/185)),row=w*r;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,k=i*4;
  if(!data[k+3])continue;
  const l=x>=r?i-r:i,b=x+r<w?i+r:i,u=y>=r?i-row:i,d=y+r<h?i+row:i;
  const lum=light[i];
  // Preserve the silhouette, printed emblems and deep internal lines.
  const edge=Math.min(data[l*4+3],data[b*4+3],data[u*4+3],data[d*4+3]);
  if(edge<72){
   data[k]=9;data[k+1]=13;data[k+2]=20;
   continue;
  }
  const mean=(light[l]+light[b]+light[u]+light[d])*.25;
  const ink=Math.min(1,Math.max(0,(mean-lum-15)/35));
  const base=tones[Math.round(lum*.52+mean*.48)];
  const chroma=(.75+Math.min(.22,lum/400))*(1-.64*ink);
  const level=base*(1-ink)+9*ink;
  const cool=(1-ink)*Math.min(1,level/32)*Math.max(0,1-level/180);
  data[k]=level+(data[k]-lum)*chroma-7*cool;
  data[k+1]=level+(data[k+1]-lum)*chroma+2*cool+2*ink;
  data[k+2]=level+(data[k+2]-lum)*chroma+13*cool+6*ink;
 }
}

const shaded=new WeakSet();
let surface;
// Process once per frame of source art. A common working resolution
// keeps contour weights consistent across the different source atlases.
export function inkFrame(canvas){
 if(shaded.has(canvas))return canvas;
 surface??=document.createElement('canvas');
 const scale=Math.min(1,400/canvas.height);
 const w=surface.width=Math.round(canvas.width*scale),h=surface.height=Math.round(canvas.height*scale);
 const ctx=surface.getContext('2d',{willReadFrequently:true});
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(canvas,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h);
 shadeFigure(pixels.data,w,h);
 ctx.putImageData(pixels,0,0);
 const dest=canvas.getContext('2d');
 dest.save();dest.globalCompositeOperation='copy';
 dest.drawImage(surface,0,0,canvas.width,canvas.height);dest.restore();
 shaded.add(canvas);
 return canvas;
}
