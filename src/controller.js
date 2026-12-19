// Browser standard mapping, using button positions rather than device names.
const bindings=[' ','Shift','f','v','e','k','c','j','next','pause','n','b','q','x','r','t'];
const directions=['up','down','left','right'];
export function readPad(pad){
 const down=new Set(),dx=pad.axes[0]||0,dy=pad.axes[1]||0;
 for(const [index,key] of bindings.entries()){
  const button=pad.buttons[index];
  if(button?.pressed||button?.value>.35)down.add(key);
 }
 if(Math.abs(dx)>.31)down.add(dx<0?'a':'d');
 if(Math.abs(dy)>.31)down.add(dy<0?'w':'s');
 if(Math.abs(pad.axes[2])>.7)down.add('z');
 return down;
}
export function readDirection(down){
 const index=[['q','w'],['x','s'],['r','a'],['t','d']].findIndex(pair=>pair.some(k=>down.has(k)));
 return directions[index];
}

// Separate held controller inputs from keyboard/touch. A controller release
// must never cancel a simultaneously held keyboard key.
export function controller({onChange,onPress,onDirection,inMenu}){
 let index=null,previous=new Set(),repeatAt=0,lastDir,blocked=new Set();
 const held=new Set();
 function poll(now){
  let pads;
  try{pads=navigator.getGamepads?.()??[];}catch{pads=[];}
  const valid=p=>p&&p.connected!==false&&p.mapping==='standard';
  const pad=valid(pads[index])?pads[index]:Array.from(pads).find(valid);
  if((pad?.index??null)!==index){
   const lost=index!==null;
   index=pad?.index??null;previous.clear();blocked.clear();lastDir=null;held.clear();
   onChange(!!pad,lost);
  }
  if(!pad)return;
  const down=readPad(pad);
  const menu=inMenu();
  const pressed=[...down].filter(k=>!previous.has(k));
  previous=down;
  held.clear();
  for(const key of blocked)if(!down.has(key))blocked.delete(key);
  if(document.hidden){blocked=new Set(down);return;}
  if(menu){
   // No carryover of A/Start, a held trigger or a stick used in a menu.
   blocked=new Set(down);
   const dir=readDirection(down);
   if(dir&&(dir!==lastDir||now>=repeatAt)){
    onDirection(dir);repeatAt=now+(dir===lastDir?160:380);
   }
   lastDir=dir;
   for(const key of pressed)if(!['w','a','s','d','q','r','t','x'].includes(key)){
    onPress(key,true);break;
   }
  }else{
   lastDir=null;
   for(const key of down)if(!blocked.has(key))held.add(key);
   if(held.has('e'))held.add('h');
   for(const key of pressed)if(!blocked.has(key))onPress(key,false);
  }
 }
 return {held,poll,get connected(){return index!==null;}};
}

export function highlight(button){
 document.querySelector('.pad-focus')?.classList.remove('pad-focus');
 if(!button)return;
 button.classList.add('pad-focus');
 button.focus({preventScroll:true});button.scrollIntoView({block:'nearest',inline:'nearest'});
}
export function moveHighlight(container,dir,initial){
 const buttons=[...container.querySelectorAll('button:not(:disabled),select,a[href]')].filter(b=>b.getClientRects().length);
 const current=buttons.find(b=>b.classList.contains('pad-focus'));
 if(!current){highlight(initial||buttons[0]);return;}
 const horizontal=dir==='left'||dir==='right',sign=dir==='up'||dir==='left'?-1:1;
 if(current.tagName==='SELECT'&&horizontal){
  current.selectedIndex=Math.max(0,Math.min(current.options.length-1,current.selectedIndex+sign));
  current.dispatchEvent(new Event('change'));return;
 }
 const rect=current.getBoundingClientRect();
 let best=Infinity,next;
 for(const b of buttons){
  const r=b.getBoundingClientRect();
  const dx=r.left-rect.left+(r.width-rect.width)/2,dy=r.top-rect.top+(r.height-rect.height)/2;
  const forward=(horizontal?dx:dy)*sign;
  if(forward<=5)continue;
  const cost=forward+Math.abs(horizontal?dy:dx)*1.8;
  if(cost<best){best=cost;next=b;}
 }
 if(next)highlight(next);
}
