// Connected silhouettes allow tightly packed atlas rows without borrowing a
// neighbouring character's boot or helmet. Original painted pixels are kept.
export function figureCells(image,columns,rows,softEdges=false){
 const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
 const {data}=g.getImageData(0,0,c.width,c.height),w=c.width,h=c.height,seen=new Uint8Array(w*h),queue=new Int32Array(w*h),threshold=softEdges?48:220,figures=Array(columns*rows).fill(null);
 for(let n=0;n<w*h;n++){
  if(seen[n]||data[n*4+3]<threshold)continue;let head=0,tail=1;queue[0]=n;seen[n]=1;let left=w,right=0,top=h,bottom=0;
  while(head<tail){const p=queue[head++],x=p%w,y=Math.floor(p/w);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
   for(const q of [x>0?p-1:-1,x<w-1?p+1:-1,y>0?p-w:-1,y<h-1?p+w:-1])if(q>=0&&!seen[q]&&data[q*4+3]>=threshold){seen[q]=1;queue[tail++]=q;}
  }
  if(tail<100)continue;const col=Math.min(columns-1,Math.floor((left+right)/2/w*columns)),row=Math.min(rows-1,Math.floor((top+bottom)/2/h*rows)),i=row*columns+col;
  if(figures[i]&&figures[i].pixels>=tail)continue;
  const out=document.createElement('canvas');out.width=right-left+9;out.height=bottom-top+9;const ctx=out.getContext('2d'),pixels=ctx.createImageData(out.width,out.height);
  for(let k=0;k<tail;k++){const p=queue[k],x=p%w-left+4,y=Math.floor(p/w)-top+4,j=(y*out.width+x)*4;pixels.data[j]=data[p*4];pixels.data[j+1]=data[p*4+1];pixels.data[j+2]=data[p*4+2];pixels.data[j+3]=softEdges?data[p*4+3]:255;}
  ctx.putImageData(pixels,0,0);out.naturalWidth=out.width;out.naturalHeight=out.height;out.complete=true;figures[i]={canvas:out,pixels:tail};
 }
 return figures.map((f,i)=>{if(!f)throw new Error('Missing animation figure '+i);return f.canvas;});
}
