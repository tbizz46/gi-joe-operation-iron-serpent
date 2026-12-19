import {assetURL} from './asset-url.js';
import {projectGround} from './depth.js';

// Tight bounds in the foreground sheet. The anchors are the roots, not
// the centres, so swaying branches and bending blades stay in the soil.
const cells=[
 [8,94,311,279],[320,82,625,279],[632,51,935,278],[941,57,1249,279],
 [1,399,314,582],[318,337,624,581],[629,330,938,582],[943,351,1253,581],
 [0,676,313,888],[318,699,622,888],[628,684,938,888],[944,697,1254,889],
 [8,1009,308,1206],[313,1028,627,1208],[630,1018,938,1203],[941,949,1254,1216],
 // Field props: sandbags, drums, fallen timber, jungle and swamp plants,
 // desert and snow cover, equipment, dojo furnishings and alien growths.
 [0,137,312,276],[336,79,603,296],[623,113,939,284],[945,60,1254,291],
 [0,358,310,598],[313,323,627,599],[628,385,939,586],[944,395,1254,582],
 [0,685,310,888],[314,728,627,887],[640,673,923,904],[943,687,1254,904],
 [51,958,266,1242],[312,1040,628,1209],[628,949,939,1240],[941,968,1254,1239]
];

// rear verge, playable area, near border and closest silhouettes
const biomes={
 bg:      [[4,1,6],[2,4,1,2,6],[0,1,4,6],[3,1,6]],
 jungle:  [[4,0,6,1],[1,2,4,6,0],[1,2,6,4,0],[3,6,1]],
 swamp:   [[1,5,4],[2,5,6,1],[4,5,1,6],[5,3,1]],
 desert:  [[9,8],[8,9,8],[8,9,8],[9,8]],
 mountain:[[10,11],[11,10],[10,11],[11,10]],
 cobrala: [[7,4],[7,1,4],[7,1,7],[7,3]],
 inside:  [[12,14],[12,14,13],[13,14],[12,14]],
 crimson: [[14,12],[14,13,12],[12,14,13],[13,14]],
 dojo:    [[],[],[15],[15]]
};
// Large silhouettes alternate with low ones so each route has open
// stretches. Only the perimeter props use parallax.
const cover={
 bg:[17,16,18,19,25],jungle:[19,18,17,21,16],swamp:[20,18,21,20,19],
 desert:[16,22,25,17],mountain:[23,16,23,25,17],cobrala:[30,31,7,30],
 inside:[24,25,27,26],crimson:[27,26,25,24]
};
const grassColors={
 bg:['#192811','#576526','#bea446'],jungle:['#1c310f','#67882d','#e0ba53'],
 swamp:['#09211c','#1e5040','#60a69a'],desert:['#502e1c','#b57835','#ffcf74'],
 cobrala:['#131a2e','#336551','#87ca6d']
};
const shades={swamp:'#0c426a77',mountain:'#5796ea38',cobrala:'#2a235839',crimson:'#6a164441',inside:'#81360b27',dojo:'#8a330d3a'};
const clamp=n=>Math.max(0,Math.min(1,n));
const plant=id=>(id<12&&id!==4&&id!==9&&id!==10)||[19,21,31].includes(id);
const choose=(items,random)=>items[Math.floor(random()*items.length)];
const sprites=new Map();
let art,propsArt;
export async function loadScenery(){
 const load=async file=>{
  const image=new Image();
  image.src=assetURL(file);
  await image.decode();
  return image;
 };
 const [base,extra]=await Promise.all([load('foreground.webp'),load('field-props.png').catch(()=>null)]);
 art=base;propsArt=extra;
}

function sprite(id,biome,depth){
 const key=[id,biome,depth].join('/');
 if(sprites.has(key))return sprites.get(key);
 const [x,y,r,b]=cells[id],w=r-x,h=b-y;
 const tile=document.createElement('canvas');tile.width=w;tile.height=h;
 const c=tile.getContext('2d');
 const light=[.77,.94,.71,.46][depth];
 c.filter='brightness('+light+') saturate('+(biome==='swamp'?.62:.89)+')'+(depth===3?' blur(1.35px)':'');
 c.drawImage(id<16?art:propsArt,x,y,w,h,0,0,w,h);
 c.filter='none';
 c.globalCompositeOperation='source-atop';
 if(shades[biome]){
  c.fillStyle=shades[biome];c.fillRect(0,0,w,h);
 }
 const tint=c.createLinearGradient(0,0,0,h);
 tint.addColorStop(0,'#02081100');tint.addColorStop(.55,'#0310230d');
 tint.addColorStop(1,depth>1?'#030b16b0':'#080e1759');
 c.fillStyle=tint;c.fillRect(0,0,w,h);
 sprites.set(key,tile);return tile;
}

// Props in the fighting lanes share the exact same projection as the cast.
// Only layers beyond the walkable strip move at a different camera speed.
const rates=[.57,1,1.24,1.59];
export const sceneryX=(prop,camera)=>prop.x-camera*rates[prop.depth];
export function makeScenery(stage,biome,width){
 let seed=stage*8353+37;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const bank=biomes[biome],items=[];
 if(!bank)return items;
 const add=(depth,x,lane,id,w,flip=random()>.5)=>{
  const [l,t,r,b]=cells[id],h=w*(b-t)/(r-l);
  const y=depth===0?429:depth===1?projectGround(lane):depth===2?810+random()*25:857+random()*36;
  items.push({id,depth,x,y,lane,w,h,flip,phase:random()*6.28});
 };
 if(biome==='dojo'){
  // Keep the duelling lanes clear, framing the mat from the apron.
  add(2,34,760,15,232);
  add(2,1415,760,15,221,true);
  add(2,150,760,28,110);
  add(2,1290,760,28,110,true);
  add(2,1090,760,29,212);
  return items;
 }
 const interior=biome==='inside'||biome==='crimson';
 const dense=['jungle','swamp','cobrala'].includes(biome);
 // A low distant strip breaks up the painted horizon.
 for(let x=27;x<width;x+=280+random()*420){
  // Hard surfaces start at the floor seam. Cases must move with the
  // tiles, never with the distant walls behind them.
  if(interior)add(1,x,518+random()*12,choose(bank[0],random),115+68*random());
  else add(0,x,490,choose(bank[0],random),105+90*random());
  if(dense)add(0,x+104,490,choose(bank[0],random),78+63*random());
 }
 // The first bush is just beyond the starting position. Passing below
 // it reverses the overlap naturally, using the existing lane ordering.
 const entry=interior?14:biome==='desert'?8:biome==='mountain'?11:biome==='cobrala'?7:biome==='swamp'?5:1;
 add(1,622,659,entry,interior?145:155);
 if(!interior)add(1,539,664,biome==='desert'?8:biome==='mountain'?10:2,78);
 const lanes=[564,611,682,543,637];
 let i=0;
 for(let x=142;x<width+80;x+=(dense?275:interior?485:372)+random()*168){
  if(Math.abs(x-601)<202)continue;
  const lane=lanes[i++%lanes.length]+(random()-.5)*20;
  const w=interior?108+random()*52:90+random()*64;
  add(1,x,lane,choose(bank[1],random),w);
  if(!interior&&random()<.72)add(1,x+w*.53,lane+4,choose(bank[1],random),w*.52);
 }
 // Waist-high cover sits just inside the near lane. Running along the
 // bottom edge puts the player in front of the same object.
 for(let x=325;x<width;x+=385+random()*190){
  const lane=694+random()*28;
  const id=choose(bank[2],random);
  if(items.some(p=>p.depth===1&&Math.abs(p.lane-lane)<48&&Math.abs(p.x-x)<170))continue;
  add(1,x,lane,id,182+random()*48);
 }
 // Fill open pockets in alternating lanes. These are fixed points on
 // the ground, so walking around one changes who occludes whom.
 const set=cover[biome];
 let slot=0;
 for(let x=420;x<width;x+=300+random()*108){
  const lane=[555,674,602,708][slot++%4];
  const id=set[(slot-1)%set.length];
  const [l,t,r,b]=cells[id];
  const w=Math.min(158+random()*60,128*(r-l)/(b-t));
  const clear=(x,y)=>!items.some(p=>p.depth===1&&Math.abs(p.lane-y)<64&&Math.abs(p.x-x)<(p.w+w)*.46);
  const gap=[lane,690,565,631].find(y=>clear(x,y));
  if(gap)add(1,x,gap,id,w);
 }
 // Larger near silhouettes overlap the edge of the screen. Leave windows
 // between them so that moving downstage doesn't hide the entire path.
 for(let x=-60;x<width*1.24;x+=(interior?355:305)+random()*195){
  const id=random()<.5?choose(set,random):choose(bank[2],random);
  const [l,t,r,b]=cells[id];
  const w=Math.min((interior?231:225)+random()*72,180*(r-l)/(b-t));
  add(2,x,760,id,w);
  if(!interior)add(2,x+w*.55,760,choose(bank[2],random),w*.64);
 }
 if(interior){
  for(let x=80;x<width*1.59;x+=695+random()*280){
   add(3,x,780,choose(bank[3],random),309+random()*59);
  }
 }else{
  for(let x=24;x<width*1.59;x+=658+random()*350){
   add(3,x,780,choose(bank[3],random),310+random()*87);
  }
  add(3,1424,780,bank[3][0],356,true);
 }
 return items;
}

function contactShadow(c,x,p,biome){
 const hard=biome==='crimson'||biome==='inside';
 const y=p.y-(hard?p.h*.06:3);
 if(hard){
  // A compressed reflection on the polished floor and a tight shadow
  // across the full footprint, including the two feet of a barricade.
  c.save();c.translate(x,y);
  c.scale(p.flip?-1:1,1);
  c.save();c.scale(1,-1);c.globalAlpha*=.17;
  c.drawImage(sprite(p.id,biome,p.depth),-p.w/2,-p.h*.34,p.w,p.h*.38);
  c.restore();
  const contact=c.createLinearGradient(0,-8,0,10);
  contact.addColorStop(0,'#06030a00');contact.addColorStop(.46,'#030109ed');contact.addColorStop(1,'#06030a00');
  c.fillStyle=contact;c.fillRect(-p.w*.48,-8,p.w*.96,18);
  c.restore();
 }
 c.save();c.translate(x,y);c.scale(p.w*.63,p.h*.147);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,'#020504cf');g.addColorStop(.48,'#08080787');g.addColorStop(1,'#02050400');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 if(!grassColors[biome])return;
 // Low, uneven patches around the roots soften the cut edge of the artwork.
 c.save();c.translate(x,y);c.scale(p.w,p.h);
 for(let i=0;i<17;i++){
  const dx=.5*Math.sin(p.phase+i*4.75),dy=.055*Math.cos(i*2.3+p.phase);
  const size=.012+.018*(1+Math.sin(i*3.8));
  c.fillStyle='#0d0c07a0';c.beginPath();c.ellipse(dx,dy,size,size*.58,0,0,Math.PI*2);c.fill();
  c.fillStyle=grassColors[biome][i%2]+'96';
  c.fillRect(dx-size*.65,dy-size*.55,size,size*.32);
 }
 c.restore();
}

// Two curved edges per blade. The roots are static while the tips follow
// wind gusts and part around a passing soldier's legs.
function grass(c,p,colors,wind,brush){
 const n=p.depth===1?14:23;
 c.save();c.scale(p.w,p.h);
 const fill=c.createLinearGradient(0,0,0,-.78);
 fill.addColorStop(0,colors[0]);fill.addColorStop(.72,colors[1]);fill.addColorStop(1,colors[2]);
 c.fillStyle=fill;c.beginPath();
 for(let i=0;i<n;i++){
  const root=Math.sin(i*5.82+p.phase)*.42;
  const h=.14+.64*(.5+.5*Math.sin(i*23.7+p.phase));
  const lean=root*.19+Math.sin(i*4.8)*.092+wind*.55+brush*.19;
  const tip=root+lean*h,half=.005+.003*Math.cos(i);
  c.moveTo(root-half,0);
  c.quadraticCurveTo(root-half,-h*.56,tip,-h);
  c.quadraticCurveTo(root+half,-h*.51,root+half,0);
 }
 c.fill();c.restore();
}

export function sceneryResponse(p,x,cast,markers){
 let brush=0,alpha=1;
 if(p.depth>0){
  for(const {entity:a,screenX} of cast){
   if(a.hidden||a.death)continue;
   const gap=p.y-projectGround(a.ground)+(a.air||0);
   const dx=a.x-p.x;
   if(p.depth===1&&Math.abs(gap)<55&&Math.abs(dx)<p.w*.65){
    brush+=(a.moveDir||a.dir||1)*(a.run||0)*(1-Math.abs(gap)/55)*(1-Math.abs(dx)/(p.w*.65));
   }
   if(a.ground>p.lane)continue;
   const overlap=p.h-gap-(a.duck||a.rollTime?44:98);
   if(overlap>0){
    const weight=clamp((p.w*.49+38-Math.abs(screenX-x))/52);
    alpha=Math.min(alpha,1-weight*.75*clamp(overlap/55));
   }
  }
  for(const m of markers){
   if(m.ground>p.lane||p.y-projectGround(m.ground)>p.h+12)continue;
   alpha=Math.min(alpha,1-.78*clamp((p.w*.48+58-Math.abs(m.screenX-x))/50));
  }
 }
 return {brush:Math.max(-1,Math.min(1,brush)),alpha};
}

function drawProp(c,p,x,biome,time,{brush,alpha}){
 const im=sprite(p.id,biome,p.depth);
 const leafy=plant(p.id);
 const wind=.032*Math.sin(time*1.9+p.phase)+.014*Math.sin(time*3.1+p.x*.01);
 c.save();c.translate(x,p.y);c.globalAlpha*=alpha;
 if(p.flip)c.scale(-1,1);
 const bend=(wind+.14*brush)*(p.flip?-1:1);
 c.save();
 if(leafy)c.transform(1,0,-bend,1-.08*Math.abs(brush),0,0);
 c.drawImage(im,-p.w/2,-p.h,p.w,p.h);c.restore();
 if(leafy&&grassColors[biome]&&p.depth!==0)grass(c,p,grassColors[biome],wind,brush*(p.flip?-1:1));
 c.restore();
}

export function addScenery(c,layers,props,state,cast,biome,time){
 if(!art||!props)return;
 const camera=state.camera;
 const actors=cast.filter(({entity:a})=>!a.hidden&&Math.abs(a.x-camera-720)<1050)
  .map(({entity:a})=>({entity:a,screenX:a.x-camera}));
 // Keep an armed grenade visible on the last bounce behind cover.
 const lowBombs=state.bombs.filter(b=>b.lane-b.y<75).map(b=>({x:b.x,ground:b.lane}));
 const markers=[...lowBombs,...state.drops,...state.charges,...state.op.points.filter(m=>m.progress<1),
  ...state.squad.filter(a=>a.rescue).map(a=>a.rescue)].map(m=>({...m,screenX:m.x-camera}));
 for(const p of props){
  if(p.id>=16&&!propsArt)continue;
  const x=sceneryX(p,camera);
  // Keep the parking bays clear so the running boards remain visible.
  if(state.convoy&&p.depth>0&&p.x-p.w*.55<795)continue;
  // Leave the airfield landing pad clear across parallax layers.
  if(state.stage===3&&p.x>=(state.worldWidth-1440)*rates[p.depth]+275-p.w*.55)continue;
  if(x< -p.w*.65||x>1440+p.w*.65)continue;
  const response=sceneryResponse(p,x,actors,markers);
  if(p.depth<2){
   c.save();c.globalAlpha*=response.alpha;
   contactShadow(c,x,p,biome);
   c.restore();
  }
  layers.push({lane:p.lane,order:2.5,draw:()=>drawProp(c,p,x,biome,time,response)});
 }
}
